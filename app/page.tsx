import { sql } from "@/lib/db-connection";
import { revalidatePath } from "next/cache";

async function createTable() {
  "use server";
  await sql.query(`
     CREATE TABLE IF NOT EXISTS users(
      id SERIAL  PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      address TEXT,
      phone_number INT
      )  
  `);
  revalidatePath("/");
}
export default async function DataBaseExample() {
  try {
    await sql.query("SELECT 1");
  } catch (error) {
    console.log("Database connection error", error);
    return <div>Database Connection Failed</div>;
  }
  return (
    <div>
      <h1>database connection successful</h1>
      <form action={createTable}>
        <button type="submit">Create Table</button>
      </form>
    </div>
  );
}
