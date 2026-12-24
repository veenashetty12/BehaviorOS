"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import * as THREE from "three";

// Deterministic PRNG (Mulberry32) so particle positions are pure across renders
function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Dual-color particle field
function ParticleField() {
  const ref = useRef<THREE.Points>(null);
  const ref2 = useRef<THREE.Points>(null);

  const particles1 = useMemo(() => {
    const rand = createSeededRandom(42);
    const count = 160;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 12;
      positions[i * 3 + 1] = (rand() - 0.5) * 12;
      positions[i * 3 + 2] = (rand() - 0.5) * 6;
    }
    return positions;
  }, []);

  const particles2 = useMemo(() => {
    const rand = createSeededRandom(1337);
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 8;
      positions[i * 3 + 1] = (rand() - 0.5) * 8;
      positions[i * 3 + 2] = (rand() - 0.5) * 4;
    }
    return positions;
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ref.current) {
      ref.current.rotation.y = t * 0.04;
      ref.current.rotation.x = Math.sin(t * 0.02) * 0.12;
    }
    if (ref2.current) {
      ref2.current.rotation.y = -t * 0.03;
      ref2.current.rotation.z = Math.sin(t * 0.015) * 0.08;
    }
  });

  return (
    <>
      <Points ref={ref} positions={particles1} stride={3}>
        <PointMaterial
          transparent
          color="#818cf8"
          size={0.03}
          sizeAttenuation
          depthWrite={false}
          opacity={0.7}
        />
      </Points>
      <Points ref={ref2} positions={particles2} stride={3}>
        <PointMaterial
          transparent
          color="#c084fc"
          size={0.02}
          sizeAttenuation
          depthWrite={false}
          opacity={0.5}
        />
      </Points>
    </>
  );
}

// Data pulse: a small sphere traveling along a connection
function DataPulse({
  start,
  end,
  speed,
  color,
}: {
  start: THREE.Vector3;
  end: THREE.Vector3;
  speed: number;
  color: string;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const progress = useRef(Math.random());

  useFrame((_, delta) => {
    if (!ref.current) return;
    progress.current = (progress.current + delta * speed) % 1;
    const pos = start.clone().lerp(end, progress.current);
    ref.current.position.copy(pos);
    // Pulse opacity
    const opacity = Math.sin(progress.current * Math.PI);
    (ref.current.material as THREE.MeshStandardMaterial).opacity = opacity * 0.9;
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.035, 8, 8]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={2}
        transparent
        opacity={0.9}
      />
    </mesh>
  );
}

// Neural network with glowing nodes
function NeuralNetwork() {
  const groupRef = useRef<THREE.Group>(null);

  const nodes = useMemo(() => [
    { pos: [0, 0, 0] as [number, number, number], size: 0.14, color: "#6366f1", emissive: "#4338ca" },
    { pos: [-2.2, 1.2, -0.5] as [number, number, number], size: 0.09, color: "#a855f7", emissive: "#7e22ce" },
    { pos: [2.0, 1.4, -0.3] as [number, number, number], size: 0.09, color: "#818cf8", emissive: "#4338ca" },
    { pos: [-2.5, -0.8, 0.2] as [number, number, number], size: 0.08, color: "#c084fc", emissive: "#7c3aed" },
    { pos: [2.3, -1.0, 0.4] as [number, number, number], size: 0.08, color: "#7c3aed", emissive: "#4c1d95" },
    { pos: [0, 2.5, -0.6] as [number, number, number], size: 0.08, color: "#6366f1", emissive: "#3730a3" },
    { pos: [-1.5, -2.2, 0.1] as [number, number, number], size: 0.075, color: "#8b5cf6", emissive: "#5b21b6" },
    { pos: [1.8, -2.0, -0.2] as [number, number, number], size: 0.075, color: "#a78bfa", emissive: "#6d28d9" },
  ], []);

  const connections = useMemo(() => [
    [0, 1], [0, 2], [0, 3], [0, 4],
    [1, 4], [1, 5], [2, 4], [2, 5],
    [3, 6], [4, 7], [1, 3],
  ], []);

  const pulses = useMemo(() => [
    { pair: [0, 1], speed: 0.25, color: "#818cf8" },
    { pair: [0, 2], speed: 0.18, color: "#c084fc" },
    { pair: [1, 5], speed: 0.22, color: "#a855f7" },
    { pair: [0, 4], speed: 0.30, color: "#6366f1" },
  ], []);

  const mouseRef = useRef({ x: 0, y: 0 });

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    // Mouse normalized coords from state.pointer (-1 to 1)
    const pointerX = state.pointer.x || 0;
    const pointerY = state.pointer.y || 0;

    // Smooth dampening towards target rotation
    const targetY = Math.sin(t * 0.12) * 0.3 + pointerX * 0.45;
    const targetX = Math.sin(t * 0.08) * 0.12 - pointerY * 0.35;
    groupRef.current.rotation.y += (targetY - groupRef.current.rotation.y) * 0.05;
    groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x) * 0.05;
  });

  return (
    <group ref={groupRef}>
      {/* Connection lines */}
      {connections.map(([a, b], i) => {
        const start = new THREE.Vector3(...nodes[a].pos);
        const end = new THREE.Vector3(...nodes[b].pos);
        const mid = start.clone().lerp(end, 0.5);
        const length = start.distanceTo(end);
        const direction = end.clone().sub(start).normalize();
        const quaternion = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          direction
        );
        return (
          <mesh key={i} position={mid} quaternion={quaternion}>
            <cylinderGeometry args={[0.005, 0.005, length, 6]} />
            <meshStandardMaterial
              color="#6366f1"
              emissive="#4338ca"
              emissiveIntensity={0.8}
              transparent
              opacity={0.5}
            />
          </mesh>
        );
      })}

      {/* Data pulses traveling along edges */}
      {pulses.map((p, i) => {
        const start = new THREE.Vector3(...nodes[p.pair[0]].pos);
        const end = new THREE.Vector3(...nodes[p.pair[1]].pos);
        return (
          <DataPulse key={i} start={start} end={end} speed={p.speed} color={p.color} />
        );
      })}

      {/* Nodes */}
      {nodes.map((node, i) => (
        <NodeMesh key={i} node={node} index={i} />
      ))}
    </group>
  );
}

function NodeMesh({
  node,
  index,
}: {
  node: { pos: [number, number, number]; size: number; color: string; emissive: string };
  index: number;
}) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y = node.pos[1] + Math.sin(t * 0.8 + index * 1.2) * 0.07;
    const pulse = 1 + Math.sin(t * 1.5 + index * 0.8) * 0.1;
    ref.current.scale.setScalar(pulse);
    // Animate emissive intensity for glow pulsing
    const mat = ref.current.material as THREE.MeshStandardMaterial;
    mat.emissiveIntensity = 1.8 + Math.sin(t * 2 + index * 0.9) * 0.6;
  });

  return (
    <mesh ref={ref} position={node.pos}>
      <sphereGeometry args={[node.size, 20, 20]} />
      <meshStandardMaterial
        color={node.color}
        emissive={node.emissive}
        emissiveIntensity={1.8}
        roughness={0.15}
        metalness={0.85}
      />
    </mesh>
  );
}

// CSS fallback
function NeuralNetworkFallback() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div className="absolute inset-0 bg-gradient-radial from-indigo-600/15 via-transparent to-transparent" />
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="absolute rounded-full border border-indigo-500/20"
          style={{
            width: `${(i + 1) * 100}px`,
            height: `${(i + 1) * 100}px`,
            animation: `spin ${8 + i * 4}s linear infinite ${i % 2 === 0 ? "" : "reverse"}`,
            opacity: 0.5 - i * 0.1,
            boxShadow: i === 0 ? "0 0 20px rgba(99,102,241,0.2)" : "none",
          }}
        />
      ))}
      <div className="relative z-10 w-4 h-4 rounded-full bg-indigo-500 shadow-lg shadow-indigo-500/60 animate-pulse" />
    </div>
  );
}

interface NeuralSceneProps {
  canRender3D?: boolean;
}

export default function NeuralScene({ canRender3D = true }: NeuralSceneProps) {
  if (!canRender3D) return <NeuralNetworkFallback />;

  return (
    <div className="w-full h-full min-h-[500px]">
      <Canvas
        camera={{ position: [0, 0, 5.8], fov: 55 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        dpr={[1, 2]}
        className="w-full h-full"
        style={{ background: "transparent", pointerEvents: "auto" }}
      >
        <ambientLight intensity={0.35} />
        {/* Central glow lights */}
        <pointLight position={[0, 0, 2.5]} intensity={2.5} color="#6366f1" distance={7} decay={2} />
        <pointLight position={[-2.5, 1.5, 1.5]} intensity={1.5} color="#a855f7" distance={6} decay={2} />
        <pointLight position={[2.5, -1.2, 1.5]} intensity={1.2} color="#38bdf8" distance={5} decay={2} />
        <ParticleField />
        <NeuralNetwork />
      </Canvas>
    </div>
  );
}
