import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { apiError } from "@/server/errors";
import { COOKIE_NAME, cookieOptions, createWorkspace, findWorkspace, verifyWorkspaceCookie } from "@/server/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/session: 쿠키가 유효하면 그 세션, 없으면 새 workspace를 만든다.
export async function GET() {
  const store = await cookies();
  const id = verifyWorkspaceCookie(store.get(COOKIE_NAME)?.value);
  if (id) {
    const session = await findWorkspace(id);
    if (session) return NextResponse.json(session);
  }
  try {
    const created = await createWorkspace();
    const res = NextResponse.json(created.session);
    res.cookies.set(COOKIE_NAME, created.cookie, cookieOptions(new Date(created.session.expiresAt)));
    return res;
  } catch {
    return apiError(500, "INTERNAL", "세션을 만들지 못했습니다.");
  }
}
