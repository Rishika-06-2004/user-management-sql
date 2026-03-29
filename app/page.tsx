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
      phone_number BIGINT
      )  
  `);
  revalidatePath("/");
}

async function insertPredefinedData() {
  "use server";
  await sql.query(`
    INSERT INTO  users(name,email,address,phone_number)
    VALUES
      ('John Doe', 'john@gmail.com', '123 Main St', 1234567890),
      ('Jane Smith', 'jane@gmail.com', '456 Elm St', 9987654321),
      ('Bob Johnson', 'bob@gmail.com', '789 Oak St', 1234567890),
      ('Alice Williams', 'alice@gmail.com', '101 Pine St', 9987654321),
      ('Charlie Brown', 'charlie@gmail.com', '112 Birch St', 1234567890)
    ON CONFLICT DO NOTHING
  `);
  revalidatePath("/");
}
async function dropTable() {
  "use server";
  await sql.query(`DROP TABLE users`);
  revalidatePath("/");
}

async function addUserData(formData: FormData) {
  "use server";
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const phone_number = Number(formData.get("phone_number"));
  if (!name || !email || !address || !phone_number) {
    throw new Error("Invalid Form Input");
  }
  await sql.query(
    `INSERT INTO users (name,email,address,phone_number) VALUES ($1,$2,$3,$4)`,
    [name, email, address, phone_number],
  );
  revalidatePath("/");
}
async function displayUsers() {
  "use server";
  try {
    const userData = await sql.query(`SELECT * FROM users`);
    return userData.rows;
  } catch (error) {
    console.error("Error.......", error);
    return [];
  }
}
async function deleteUser(formData: FormData) {
  "use server";
  const id = Number(formData.get("id"));
  if (!id) {
    throw new Error("Invalid ID Input");
  }
  await sql.query(`DELETE FROM users WHERE id=$1`, [id]);
  revalidatePath("/");
}
export default async function DataBaseExample() {
  try {
    await sql.query("SELECT 1");
  } catch (error) {
    console.log("Database connection error", error);
    return <div>Database Connection Failed</div>;
  }

  const usersData = await displayUsers();
  return (
    <div>
      <h1>database connection successful</h1>
      <br />
      <br />
      <form action={createTable}>
        <label>Create Table : ---</label>
        <button
          type="submit"
          className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-zinc-800"
        >
          Create Table
        </button>
        <br />
        <br />
      </form>
      <form action={insertPredefinedData}>
        <label>Insert Predefined Data : ---</label>
        <button
          type="submit"
          className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-zinc-800"
        >
          Insert Predefined Data
        </button>
        <br />
        <br />
      </form>

      <form action={dropTable}>
        <label>Drop Table : ---</label>
        <button
          type="submit"
          className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-zinc-800"
        >
          Drop Table
        </button>
        <br />
      </form>
      <br />
      <br />
      <form action={addUserData}>
        <label>Add User Data : ---</label>
        <br />
        <label>Name : --- </label>
        <input
          type="text"
          name="name"
          placeholder="Enter name"
          className="border p-2"
          required
        />

        <br />
        <label>Email : ---</label>
        <input
          type="email"
          name="email"
          placeholder="Enter email"
          className="border p-2"
          required
        />

        <br />
        <label>Address : --- </label>
        <input
          type="text"
          name="address"
          placeholder="Enter address"
          className="border p-2"
          required
        />

        <br />
        <label>Phone Number : --- </label>
        <input
          type="number"
          name="phone_number"
          placeholder="Enter phone number"
          className="border p-2"
          required
        />

        <br />
        <br />
        <button
          type="submit"
          className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-zinc-800"
        >
          Add User Data
        </button>
        <br />
        <br />
      </form>
      <table className="border-3">
        <tr className="border-2">
          <th className="border-2 px-3 py-3">ID</th>
          <th className="border-2 px-3 py-3">Name</th>
          <th className="border-2 px-3 py-3">Email</th>
          <th className="border-2 px-3 py-3">Address</th>
          <th className="border-2 px-3 py-3">Phone Number</th>
          <th className="border-2 px-3 py-3">Actions</th>
        </tr>
        {usersData.map((user, index) => (
          <tr key={index} className="border-2">
            <td className="border-2 px-2 py-2">{user.id}</td>
            <td className="border-2 px-2 py-2">{user.name}</td>
            <td className="border-2 px-2 py-2">{user.email}</td>
            <td className="border-2 px-2 py-2">{user.address}</td>
            <td className="border-2 px-2 py-2">{user.phone_number}</td>
            <td className="border-2 px-2 py-2">
              <form action={deleteUser}>
                <input type="hidden" name="id" value={user.id} />
                <button
                  type="submit"
                  className="rounded-2xl border border-zinc-200 px-6 py-3 text-white bg-red-500 hover:bg-red-300"
                >
                  Delete
                </button>
              </form>
            </td>
          </tr>
        ))}
      </table>
    </div>
  );
}
