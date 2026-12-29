import { NextResponse } from "next/server";
import type { ApiError } from "@/contracts/api";

export function apiError(status: number, code: string, message: string) {
  const body: ApiError = { error: { code, message, requestId: crypto.randomUUID() } };
  return NextResponse.json(body, { status });
}
