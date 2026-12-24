/**
 * Structured JSON logger for API requests, security audits, and errors.
 * Outputs single-line JSON in production for log aggregators (Vercel, Datadog, Axiom).
 */

export type LogLevel = "info" | "warn" | "error";

interface LogPayload {
  ts: string;
  level: LogLevel;
  event: string;
  route?: string;
  userId?: string;
  status?: number;
  durationMs?: number;
  meta?: Record<string, unknown>;
}

function emit(payload: LogPayload): void {
  const line = JSON.stringify(payload);
  if (payload.level === "error") {
    console.error(line);
  } else if (payload.level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export function logAudit(event: string, userId: string, meta?: Record<string, unknown>): void {
  emit({
    ts: new Date().toISOString(),
    level: "info",
    event,
    userId,
    meta,
  });
}

export function logRequest(
  route: string,
  status: number,
  durationMs: number,
  userId?: string,
  meta?: Record<string, unknown>
): void {
  emit({
    ts: new Date().toISOString(),
    level: status >= 500 ? "error" : status >= 400 ? "warn" : "info",
    event: "api.request",
    route,
    userId,
    status,
    durationMs,
    meta,
  });
}
