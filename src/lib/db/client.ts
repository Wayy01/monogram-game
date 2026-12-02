import "server-only";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

const globalForDb = globalThis as unknown as { __glimmerSql?: ReturnType<typeof postgres> };

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local.");
  return postgres(url, { max: 5, idle_timeout: 20, connect_timeout: 8 });
}

const sqlClient = globalForDb.__glimmerSql ?? createClient();
if (process.env.NODE_ENV !== "production") globalForDb.__glimmerSql = sqlClient;

export const db = drizzle(sqlClient, { schema, casing: "snake_case" });
