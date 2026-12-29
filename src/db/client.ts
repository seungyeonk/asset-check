import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";

// Neon pooled 연결 문자열을 DATABASE_URL로 읽는다. 개발 중 핫리로드에도 Pool을 하나만 만든다.
const g = globalThis as unknown as { __pgPool?: Pool };

// 연결은 첫 쿼리 때 열린다. DATABASE_URL이 없으면 쿼리에서 실패한다.
function createPool() {
  return new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
}

export const pool = g.__pgPool ?? (g.__pgPool = createPool());
export const db = drizzle(pool, { schema });
