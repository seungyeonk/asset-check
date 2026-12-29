import { NextResponse } from "next/server";
import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { auditLog } from "@/db/schema";
import { currentWorkspace, parsePage, PAGE_SIZE, pageOffset } from "@/server/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/audit?page: 처리 이력(작업공간 단위)
export async function GET(req: Request) {
  const ws = await currentWorkspace();
  if ("error" in ws) return ws.error;
  const page = parsePage(new URL(req.url).searchParams.get("page"));
  const where = eq(auditLog.workspaceId, ws.id);
  const [{ n }] = await db.select({ n: count() }).from(auditLog).where(where);
  const rows = await db.select().from(auditLog).where(where)
    .orderBy(desc(auditLog.createdAt)).limit(PAGE_SIZE).offset(pageOffset(page));
  const items = rows.map((r) => ({
    id: r.id, action: r.action, assetNo: r.assetNo, reason: r.reason,
    before: r.before, after: r.after, createdAt: r.createdAt.toISOString(),
  }));
  return NextResponse.json({ items, total: n, page, pageSize: PAGE_SIZE });
}
