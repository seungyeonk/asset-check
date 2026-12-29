import { and, asc, count, eq, inArray, like } from "drizzle-orm";
import { db } from "@/db/client";
import { asset, employee, finding, surveyRow } from "@/db/schema";
import { PAGE_SIZE, pageOffset } from "@/server/guard";
import type { Action, Asset, FindingCode, FindingStatus, SurveyRow } from "@/contracts/domain";
import type { FindingItem } from "@/contracts/api";

// SPEC 5장 표. 도메인 모듈(allowedActions)이 합쳐지면 그쪽으로 옮긴다.
const ACTIONS_BY_CODE: Partial<Record<FindingCode, Action[]>> = {
  HOLDER_MISMATCH: ["APPLY", "HOLD", "DISMISS"],
  LOCATION_MISMATCH: ["APPLY", "HOLD", "DISMISS"],
  UNREGISTERED: ["APPLY", "HOLD", "DISMISS"],
  LEAVER_UNRETURNED: ["RETURN", "HOLD", "DISMISS"],
};
export function allowedFor(code: FindingCode, status: FindingStatus): Action[] {
  if (status !== "OPEN" && status !== "HELD") return [];
  const specific = ACTIONS_BY_CODE[code] ?? [];
  return [...new Set([...specific, "HOLD", "DISMISS"])] as Action[];
}

type Row = typeof finding.$inferSelect;

/** finding 행을 화면용 FindingItem으로 바꾼다. 장부, 실사, 사번 이름을 한 번에 채운다. */
export async function toItems(batchId: string, rows: Row[]): Promise<FindingItem[]> {
  if (rows.length === 0) return [];
  const assetNos = [...new Set(rows.map((r) => r.assetNo))];
  const [assets, surveys] = await Promise.all([
    db.select().from(asset).where(and(eq(asset.batchId, batchId), inArray(asset.assetNo, assetNos))),
    db.select().from(surveyRow).where(and(eq(surveyRow.batchId, batchId), inArray(surveyRow.assetNo, assetNos))),
  ]);
  const empNos = [...new Set([...assets, ...surveys].map((x) => x.holderEmpNo).filter((x): x is string => !!x))];
  const emps = empNos.length
    ? await db.select().from(employee).where(and(eq(employee.batchId, batchId), inArray(employee.empNo, empNos)))
    : [];
  const nameOf = new Map(emps.map((e) => [e.empNo, e.name]));
  const regByNo = new Map(assets.map((a) => [a.assetNo, a]));
  const surByNo = new Map(surveys.map((s) => [s.assetNo, s]));

  return rows.map((r) => {
    const a = regByNo.get(r.assetNo);
    const s = surByNo.get(r.assetNo);
    const register: Asset | null = a
      ? { assetNo: a.assetNo, category: a.category, model: a.model, holderEmpNo: a.holderEmpNo, location: a.location, status: a.status as Asset["status"] }
      : null;
    const survey: SurveyRow | null = s
      ? { assetNo: s.assetNo, holderEmpNo: s.holderEmpNo, location: s.location, surveyedAt: s.surveyedAt }
      : null;
    return {
      id: r.id,
      code: r.code as FindingCode,
      assetNo: r.assetNo,
      status: r.status as FindingStatus,
      register,
      survey,
      holderName: a?.holderEmpNo ? nameOf.get(a.holderEmpNo) ?? null : null,
      surveyHolderName: s?.holderEmpNo ? nameOf.get(s.holderEmpNo) ?? null : null,
      allowedActions: allowedFor(r.code as FindingCode, r.status as FindingStatus),
      reason: r.reason,
      resolvedAt: r.resolvedAt ? r.resolvedAt.toISOString() : null,
    };
  });
}

export async function listFindings(batchId: string, q: { code?: string; status?: string; search?: string; page: number }) {
  const conds = [eq(finding.batchId, batchId)];
  if (q.code) conds.push(eq(finding.code, q.code));
  if (q.status) conds.push(eq(finding.status, q.status));
  if (q.search) conds.push(like(finding.assetNo, `%${q.search.replace(/[\\%_]/g, "\\$&")}%`));
  const where = and(...conds);
  const [{ n }] = await db.select({ n: count() }).from(finding).where(where);
  const rows = await db
    .select()
    .from(finding)
    .where(where)
    .orderBy(asc(finding.code), asc(finding.assetNo), asc(finding.id))
    .limit(PAGE_SIZE)
    .offset(pageOffset(q.page));
  return { items: await toItems(batchId, rows), total: n, page: q.page, pageSize: PAGE_SIZE };
}

