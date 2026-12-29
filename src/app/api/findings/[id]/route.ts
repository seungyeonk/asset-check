import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { finding } from "@/db/schema";
import { currentWorkspace, latestBatchId } from "@/server/guard";
import { toItems } from "@/server/findings";
import { apiError } from "@/server/errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f-]{36}$/i;

// GET /api/findings/{id}. 다른 workspace의 id는 404.
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const ws = await currentWorkspace();
  if ("error" in ws) return ws.error;
  const { id } = await ctx.params;
  if (!UUID.test(id)) return apiError(404, "NOT_FOUND", "항목을 찾을 수 없습니다.");
  const batchId = await latestBatchId(ws.id);
  if (!batchId) return apiError(404, "NOT_FOUND", "항목을 찾을 수 없습니다.");
  const [row] = await db.select().from(finding).where(and(eq(finding.id, id), eq(finding.batchId, batchId))).limit(1);
  if (!row) return apiError(404, "NOT_FOUND", "항목을 찾을 수 없습니다.");
  const [item] = await toItems(batchId, [row]);
  return NextResponse.json(item);
}
