// Codex A 담당. 아래 stub을 구현으로 바꾼다. export 이름과 타입은 유지.
import type { AllowedActions, ApplyAction, ParseWorkbook, Reconcile } from "@/contracts/domain";
const todo = () => { throw new Error("not implemented"); };
export const parseWorkbook: ParseWorkbook = async () => todo();
export const reconcile: Reconcile = () => todo();
export const allowedActions: AllowedActions = () => todo();
export const applyAction: ApplyAction = () => todo();
