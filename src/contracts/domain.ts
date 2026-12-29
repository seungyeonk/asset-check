// 공통 계약. 변경은 SPEC.md 수정과 함께, Claude Code만 한다.
export const ASSET_STATUS = ["사용중", "재고", "폐기"] as const;
export type AssetStatus = (typeof ASSET_STATUS)[number];

export type Employee = { empNo: string; name: string; department: string; leaveDate: string | null };
export type Asset = {
  assetNo: string; category: string; model: string;
  holderEmpNo: string | null; location: string; status: AssetStatus;
};
export type SurveyRow = { assetNo: string; holderEmpNo: string | null; location: string; surveyedAt: string };

export const SHEETS = { employees: "직원", assets: "자산장부", survey: "실사결과" } as const;
export const HEADERS = {
  employees: ["사번", "이름", "부서", "퇴사일"],
  assets: ["자산번호", "분류", "모델", "보유자사번", "위치", "상태"],
  survey: ["자산번호", "보유자사번", "위치", "실사일"],
} as const;

export type RowErrorCode =
  | "MISSING_VALUE" | "INVALID_CODE" | "INVALID_DATE" | "DUPLICATE_EMPLOYEE" | "DUPLICATE_ASSET";
export type RowError = {
  sheet: string; row: number; code: RowErrorCode; assetNo: string | null; message: string;
};

export type ParsedWorkbook = {
  employees: Employee[]; assets: Asset[]; survey: SurveyRow[];
  rowErrors: RowError[];
  /** 오류나 중복이 있어 대조에서 제외하는 자산번호 */
  blockedAssetNos: string[];
};

export const FINDING_CODES = [
  "DUPLICATE_ASSET", "UNREGISTERED", "NOT_FOUND", "HOLDER_MISMATCH", "LOCATION_MISMATCH",
  "UNKNOWN_HOLDER", "LEAVER_UNRETURNED", "LEAVER_HOLDING", "DISPOSED_FOUND",
] as const;
export type FindingCode = (typeof FINDING_CODES)[number];
export type FindingDraft = {
  code: FindingCode; assetNo: string;
  register: Asset | null; survey: SurveyRow | null;
};

export const ACTIONS = ["APPLY", "RETURN", "HOLD", "DISMISS"] as const;
export type Action = (typeof ACTIONS)[number];
export type FindingStatus = "OPEN" | "APPLIED" | "RETURNED" | "HELD" | "DISMISSED" | "CLEARED";

/** 전체 양식이 잘못되면(시트나 머리글 누락, 행 수 초과) code를 담아 throw */
export class WorkbookFormatError extends Error {
  constructor(public code: "BAD_FILE" | "MISSING_SHEET" | "BAD_HEADER" | "TOO_MANY_ROWS", message: string) {
    super(message);
  }
}
export const MAX_ROWS_PER_SHEET = 1000;
export const MAX_FILE_BYTES = 1_000_000;

export type ParseWorkbook = (file: ArrayBuffer) => Promise<ParsedWorkbook>;
export type Reconcile = (input: {
  employees: Employee[]; assets: Asset[]; survey: SurveyRow[];
  blockedAssetNos: string[]; duplicateAssetNos: string[]; baseDate: string;
}) => FindingDraft[];
export type AllowedActions = (
  finding: FindingDraft, employees: Employee[], baseDate: string,
) => Action[];
export type ApplyAction = (finding: FindingDraft, action: "APPLY" | "RETURN") => Asset;
