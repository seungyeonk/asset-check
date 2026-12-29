import { cookies } from "next/headers";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { batch } from "@/db/schema";
import { COOKIE_NAME, verifyWorkspaceCookie, findWorkspace } from "@/server/session";
import { apiError } from "@/server/errors";

export const PAGE_SIZE = 20;

/** 쿠키의 workspace를 찾는다. 없으면 401, 만료되었으면 401. */
export async function currentWorkspace() {
  const store = await cookies();
  const id = verifyWorkspaceCookie(store.get(COOKIE_NAME)?.value);
  if (!id) return { error: apiError(401, "UNAUTHORIZED", "세션이 없습니다.") } as const;
  const session = await findWorkspace(id);
  if (!session) return { error: apiError(401, "UNAUTHORIZED", "세션이 만료되었습니다.") } as const;
  return { id, session } as const;
}

/** workspace의 최신 batch id. 없으면 null. */
export async function latestBatchId(workspaceId: string): Promise<string | null> {
  const [row] = await db
    .select({ id: batch.id })
    .from(batch)
    .where(eq(batch.workspaceId, workspaceId))
    .orderBy(desc(batch.createdAt))
    .limit(1);
  return row?.id ?? null;
}

export function parsePage(raw: string | null): number {
  const n = Number.parseInt(raw ?? "1", 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

export const pageOffset = (page: number) => (page - 1) * PAGE_SIZE;
