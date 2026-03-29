import { Pool } from "pg";
import "server-only";
export const sql = new Pool({
  connectionString:
    "postgresql://postgres:123456@localhost:5432/DatabaseExample?schema=public",
});
