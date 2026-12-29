import { date, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const workspaceId = () =>
  uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" });
const batchId = () => uuid("batch_id").notNull().references(() => batch.id, { onDelete: "cascade" });

export const workspace = pgTable("workspace", {
  id: id(), role: text("role").notNull().default("MANAGER"), createdAt: createdAt(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});
export const batch = pgTable("batch", {
  id: id(), workspaceId: workspaceId(), fileName: text("file_name").notNull(),
  fileHash: text("file_hash").notNull(), baseDate: date("base_date").notNull(), createdAt: createdAt(),
}, (t) => [uniqueIndex("batch_ws_hash_date").on(t.workspaceId, t.fileHash, t.baseDate)]);
export const employee = pgTable("employee", {
  id: id(), batchId: batchId(), empNo: text("emp_no").notNull(), name: text("name").notNull(),
  department: text("department").notNull(), leaveDate: date("leave_date"),
}, (t) => [uniqueIndex("employee_batch_no").on(t.batchId, t.empNo)]);
export const asset = pgTable("asset", {
  id: id(), batchId: batchId(), assetNo: text("asset_no").notNull(), category: text("category").notNull(),
  model: text("model").notNull(), holderEmpNo: text("holder_emp_no"), location: text("location").notNull(),
  status: text("status").notNull(),
}, (t) => [uniqueIndex("asset_batch_no").on(t.batchId, t.assetNo)]);
export const surveyRow = pgTable("survey_row", {
  id: id(), batchId: batchId(), assetNo: text("asset_no").notNull(), holderEmpNo: text("holder_emp_no"),
  location: text("location").notNull(), surveyedAt: date("surveyed_at").notNull(),
}, (t) => [uniqueIndex("survey_batch_no").on(t.batchId, t.assetNo)]);
export const rowError = pgTable("row_error", {
  id: id(), batchId: batchId(), sheet: text("sheet").notNull(), rowNo: integer("row_no").notNull(),
  code: text("code").notNull(), assetNo: text("asset_no"), message: text("message").notNull(),
});
export const finding = pgTable("finding", {
  id: id(), batchId: batchId(), code: text("code").notNull(), assetNo: text("asset_no").notNull(),
  detail: jsonb("detail").notNull(), status: text("status").notNull().default("OPEN"),
  reason: text("reason"), resolvedAt: timestamp("resolved_at", { withTimezone: true }),
}, (t) => [
  uniqueIndex("finding_batch_code_asset").on(t.batchId, t.code, t.assetNo),
  index("finding_batch_status").on(t.batchId, t.status),
]);
export const auditLog = pgTable("audit_log", {
  id: id(), workspaceId: workspaceId(), action: text("action").notNull(), assetNo: text("asset_no"),
  reason: text("reason"), before: jsonb("before"), after: jsonb("after"), createdAt: createdAt(),
});
export const errorLog = pgTable("error_log", {
  id: id(), workspaceId: workspaceId(), requestId: text("request_id").notNull(),
  code: text("code").notNull(), message: text("message").notNull(), createdAt: createdAt(),
});
