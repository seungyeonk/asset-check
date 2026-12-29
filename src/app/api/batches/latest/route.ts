import { NextResponse } from "next/server";
import { and, count, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { asset, batch, employee, finding, rowError, surveyRow } from "@/db/schema";
import { currentWorkspace, latestBatchId } from "@/server/guard";
import type { BatchSummary } from "@/contracts/api";
import type { FindingCode, RowError } from "@/contracts/domain";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/batches/latest: 최신 batch 요약. 없으면 204.
export async function GET() {
  const ws = await currentWorkspace();
  if ("error" in ws) return ws.error;
  const batchId = await latestBatchId(ws.id);
  if (!batchId) return new NextResponse(null, { status: 204 });

  const [b] = await db.select().from(batch).where(eq(batch.id, batchId)).limit(1);
  const [emp, ast, sur, errs, findings, byCodeRows, openRows, errRows] = await Promise.all([
    db.select({ n: count() }).from(employee).where(eq(employee.batchId, batchId)),
    db.select({ n: count() }).from(asset).where(eq(asset.batchId, batchId)),
    db.select({ n: count() }).from(surveyRow).where(eq(surveyRow.batchId, batchId)),
    db.select({ n: count() }).from(rowError).where(eq(rowError.batchId, batchId)),
    db.select({ n: count() }).from(finding).where(eq(finding.batchId, batchId)),
    db.select({ code: finding.code, n: count() }).from(finding).where(eq(finding.batchId, batchId)).groupBy(finding.code),
    db.select({ n: count() }).from(finding).where(and(eq(finding.batchId, batchId), eq(finding.status, "OPEN"))),
    db.select().from(rowError).where(eq(rowError.batchId, batchId)).limit(200),
  ]);

  const rowErrors: RowError[] = errRows.map((r) => ({
    sheet: r.sheet, row: r.rowNo, code: r.code as RowError["code"], assetNo: r.assetNo, message: r.message,
  }));
  const body: BatchSummary = {
    id: b.id,
    fileName: b.fileName,
    baseDate: b.baseDate,
    createdAt: b.createdAt.toISOString(),
    counts: { employees: emp[0].n, assets: ast[0].n, survey: sur[0].n, rowErrors: errs[0].n },
    findings: {
      total: findings[0].n,
      open: openRows[0].n,
      byCode: Object.fromEntries(byCodeRows.map((r) => [r.code as FindingCode, r.n])),
    },
    rowErrors,
  };
  return NextResponse.json(body);
}
