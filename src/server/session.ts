import { createHmac, timingSafeEqual } from "node:crypto";
import { eq, lt } from "drizzle-orm";
import { db } from "@/db/client";
import { workspace } from "@/db/schema";
import type { Role, Session } from "@/contracts/api";

export const COOKIE_NAME = "ac_ws";
const TTL_MS = 24 * 60 * 60 * 1000;

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error("SESSION_SECRET is not set");
  return s;
}

function sign(id: string): string {
  return createHmac("sha256", secret()).update(id).digest("base64url");
}

/** 쿠키 값: `<workspaceId>.<HMAC>` */
export function signWorkspaceId(id: string): string {
  return `${id}.${sign(id)}`;
}

/** 서명이 맞으면 workspace id, 아니면 null */
export function verifyWorkspaceCookie(value: string | undefined): string | null {
  if (!value) return null;
  const idx = value.lastIndexOf(".");
  if (idx <= 0) return null;
  const id = value.slice(0, idx);
  const expected = Buffer.from(sign(id));
  const given = Buffer.from(value.slice(idx + 1));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return id;
}

export function cookieOptions(expires: Date) {
  return { httpOnly: true, secure: true, sameSite: "lax" as const, path: "/", expires };
}

export async function createWorkspace(): Promise<{ cookie: string; session: Session }> {
  // 만료된 workspace는 새 세션 생성 때만 지운다.
  await db.delete(workspace).where(lt(workspace.expiresAt, new Date()));
  const expiresAt = new Date(Date.now() + TTL_MS);
  const [row] = await db
    .insert(workspace)
    .values({ expiresAt })
    .returning({ id: workspace.id, role: workspace.role, expiresAt: workspace.expiresAt });
  return {
    cookie: signWorkspaceId(row.id),
    session: { role: row.role as Role, expiresAt: row.expiresAt.toISOString() },
  };
}

/** 유효한 workspace만 돌려준다. 없거나 만료되면 null. */
export async function findWorkspace(id: string): Promise<Session | null> {
  const [row] = await db.select().from(workspace).where(eq(workspace.id, id)).limit(1);
  if (!row || row.expiresAt.getTime() <= Date.now()) return null;
  return { role: row.role as Role, expiresAt: row.expiresAt.toISOString() };
}
