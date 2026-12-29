import { NextResponse } from "next/server";
import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { errorLog } from "@/db/schema";
import { currentWorkspace, parsePage, PAGE_SIZE, pageOffset } from "@/server/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/errors?page: 오류 기록(작업공간 단위). 파일 내용과 쿠키는 저장하지 않는다.
export async function GET(req: Request) {
  const ws = await currentWorkspace();
  if ("error" in ws) return ws.error;
  const page = parsePage(new URL(req.url).searchParams.get("page"));
  const where = eq(errorLog.workspaceId, ws.id);
  const [{ n }] = await db.select({ n: count() }).from(errorLog).where(where);
  const rows = await db.select().from(errorLog).where(where)
    .orderBy(desc(errorLog.createdAt)).limit(PAGE_SIZE).offset(pageOffset(page));
  const items = rows.map((r) => ({
    id: r.id, requestId: r.requestId, code: r.code, message: r.message, createdAt: r.createdAt.toISOString(),
  }));
  return NextResponse.json({ items, total: n, page, pageSize: PAGE_SIZE });
}
