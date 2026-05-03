import { Pool } from "pg";
import "server-only";
export const sql = new Pool({
  connectionString:
    "postgresql://postgres:postgres@localhost:5432/userDB?schema=public",
});
