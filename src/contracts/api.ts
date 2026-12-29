// API 계약. 화면(Codex)과 서버(Claude Code)가 함께 읽는다.
import type { Action, Asset, FindingCode, FindingStatus, RowError, SurveyRow } from "./domain";

export type Role = "MANAGER" | "VIEWER";
export type Session = { role: Role; expiresAt: string };
export type ApiError = { error: { code: string; message: string; requestId: string } };

export type BatchSummary = {
  id: string; fileName: string; baseDate: string; createdAt: string;
  counts: { employees: number; assets: number; survey: number; rowErrors: number };
  findings: { total: number; open: number; byCode: Partial<Record<FindingCode, number>> };
  rowErrors: RowError[];
};
export type FindingItem = {
  id: string; code: FindingCode; assetNo: string; status: FindingStatus;
  register: Asset | null; survey: SurveyRow | null;
  holderName: string | null; surveyHolderName: string | null;
  allowedActions: Action[]; reason: string | null; resolvedAt: string | null;
};
export type Page<T> = { items: T[]; total: number; page: number; pageSize: number };
export type ResolveRequest = { action: Action; reason: string };
export type AuditItem = {
  id: string; action: string; assetNo: string | null; reason: string | null;
  before: unknown; after: unknown; createdAt: string;
};
export type ErrorItem = { id: string; requestId: string; code: string; message: string; createdAt: string };
