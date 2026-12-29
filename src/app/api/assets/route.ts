import { NextResponse } from "next/server";
import { and, asc, count, eq, like } from "drizzle-orm";
import { db } from "@/db/client";
import { asset } from "@/db/schema";
import { currentWorkspace, latestBatchId, parsePage, PAGE_SIZE, pageOffset } from "@/server/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/assets?q&page: 최신 장부
export async function GET(req: Request) {
  const ws = await currentWorkspace();
  if ("error" in ws) return ws.error;
  const sp = new URL(req.url).searchParams;
  const page = parsePage(sp.get("page"));
  const batchId = await latestBatchId(ws.id);
  if (!batchId) return NextResponse.json({ items: [], total: 0, page, pageSize: PAGE_SIZE });
  const q = sp.get("q");
  const conds = [eq(asset.batchId, batchId)];
  if (q) conds.push(like(asset.assetNo, `%${q.replace(/[\%_]/g, "\$&")}%`));
  const where = and(...conds);
  const [{ n }] = await db.select({ n: count() }).from(asset).where(where);
  const rows = await db.select().from(asset).where(where).orderBy(asc(asset.assetNo)).limit(PAGE_SIZE).offset(pageOffset(page));
  const items = rows.map((a) => ({
    assetNo: a.assetNo, category: a.category, model: a.model,
    holderEmpNo: a.holderEmpNo, location: a.location, status: a.status,
  }));
  return NextResponse.json({ items, total: n, page, pageSize: PAGE_SIZE });
}
