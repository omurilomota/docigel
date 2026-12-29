import "dotenv/config";
import { defineConfig } from "drizzle-kit";

// Migrações e `drizzle-kit push` usam a conexão direta do Neon (sem pooler).
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!url) {
  throw new Error("DATABASE_URL is required");
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  dbCredentials: { url },
});
