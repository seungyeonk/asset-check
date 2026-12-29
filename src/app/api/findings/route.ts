import { NextResponse } from "next/server";
import { currentWorkspace, latestBatchId, parsePage } from "@/server/guard";
import { listFindings } from "@/server/findings";
import { apiError } from "@/server/errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/findings?code&status&q&page
export async function GET(req: Request) {
  const ws = await currentWorkspace();
  if ("error" in ws) return ws.error;
  const batchId = await latestBatchId(ws.id);
  if (!batchId) return apiError(404, "NOT_FOUND", "업로드한 파일이 없습니다.");
  const sp = new URL(req.url).searchParams;
  const page = await listFindings(batchId, {
    code: sp.get("code") ?? undefined,
    status: sp.get("status") ?? undefined,
    search: sp.get("q") ?? undefined,
    page: parsePage(sp.get("page")),
  });
  return NextResponse.json(page);
}
