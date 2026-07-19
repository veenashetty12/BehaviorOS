"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import * as THREE from "three";

// Dual-color particle field
function ParticleField() {
  const ref = useRef<THREE.Points>(null);
  const ref2 = useRef<THREE.Points>(null);

  const particles1 = useMemo(() => {
    const count = 160;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    return positions;
  }, []);

  const particles2 = useMemo(() => {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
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

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y = Math.sin(t * 0.12) * 0.35;
    groupRef.current.rotation.x = Math.sin(t * 0.08) * 0.12;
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
            <cylinderGeometry args={[0.004, 0.004, length, 4]} />
            <meshStandardMaterial
              color="#4338ca"
              emissive="#3730a3"
              emissiveIntensity={0.5}
              transparent
              opacity={0.4}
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
    mat.emissiveIntensity = 1.5 + Math.sin(t * 2 + index * 0.9) * 0.5;
  });

  return (
    <mesh ref={ref} position={node.pos}>
      <sphereGeometry args={[node.size, 16, 16]} />
      <meshStandardMaterial
        color={node.color}
        emissive={node.emissive}
        emissiveIntensity={1.5}
        roughness={0.2}
        metalness={0.8}
      />
    </mesh>
  );
}

// CSS fallback — shown on mobile instead of WebGL
function NeuralNetworkFallback() {
  return (
    <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
      {/* Ambient gradient only — no spinning elements that can jank on Android */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 40%, rgba(99,102,241,0.12) 0%, rgba(124,58,237,0.06) 40%, transparent 70%)",
        }}
      />
      {/* Subtle static concentric rings */}
      {[120, 240, 360].map((size, i) => (
        <div
          key={i}
          className="absolute rounded-full border border-indigo-500/10"
          style={{
            width: `${size}px`,
            height: `${size}px`,
            opacity: 0.4 - i * 0.1,
          }}
        />
      ))}
      {/* Single soft pulsing center dot */}
      <div className="relative z-10 w-3 h-3 rounded-full bg-indigo-500/60 animate-pulse" />
    </div>
  );
}

interface NeuralSceneProps {
  canRender3D: boolean;
}

export default function NeuralScene({ canRender3D }: NeuralSceneProps) {
  // Hard guard: never render WebGL canvas on mobile/touch devices
  const isMobileScreen = typeof window !== "undefined" && window.innerWidth < 768;
  if (!canRender3D || isMobileScreen) return <NeuralNetworkFallback />;

  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 55 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      dpr={[1, 2]}
      style={{ background: "transparent" }}
    >
      <ambientLight intensity={0.3} />
      {/* Central glow light */}
      <pointLight position={[0, 0, 2]} intensity={2} color="#6366f1" distance={6} decay={2} />
      <pointLight position={[-2, 1, 1]} intensity={1} color="#a855f7" distance={5} decay={2} />
      <pointLight position={[2, -1, 1]} intensity={0.8} color="#818cf8" distance={4} decay={2} />
      <ParticleField />
      <NeuralNetwork />
    </Canvas>
  );
}
