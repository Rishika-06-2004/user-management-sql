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
    const errorMessage = String(error);
    if (!errorMessage.includes('relation "users" does not exist')) {
      console.error("Error.......", error);
    }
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
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Database Management
          </h1>
          <p className="text-gray-600">Database connection successful</p>
        </div>

        {/* Control Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <form action={createTable}>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Create Table
              </label>
              <button
                type="submit"
                className="w-full rounded-md border border-zinc-200 px-3 py-2 text-sm font-medium text-white bg-blue-600 transition hover:bg-blue-700"
              >
                Create Table
              </button>
            </form>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <form action={insertPredefinedData}>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Insert Data
              </label>
              <button
                type="submit"
                className="w-full rounded-md border border-zinc-200 px-3 py-2 text-sm font-medium text-white bg-green-600 transition hover:bg-green-700"
              >
                Insert Predefined Data
              </button>
            </form>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <form action={dropTable}>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Drop Table
              </label>
              <button
                type="submit"
                className="w-full rounded-md border border-zinc-200 px-3 py-2 text-sm font-medium text-white bg-red-600 transition hover:bg-red-700"
              >
                Drop Table
              </button>
            </form>
          </div>
        </div>

        {/* Add User Form */}
        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Add New User
          </h2>
          <form
            action={addUserData}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>
              <input
                type="text"
                name="name"
                placeholder="Enter name"
                className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                placeholder="Enter email"
                className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <input
                type="text"
                name="address"
                placeholder="Enter address"
                className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                type="number"
                name="phone_number"
                placeholder="Enter phone number"
                className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full rounded-md border border-zinc-200 px-3 py-2 text-sm font-medium text-white bg-blue-600 transition hover:bg-blue-700"
              >
                Add User Data
              </button>
            </div>
          </form>
        </div>

        {/* Users Table */}
        <div className="bg-white p-6 rounded-lg shadow overflow-x-auto">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Users Data
          </h2>
          {usersData.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No users found. Click `Insert Predefined Data` to add users.
            </p>
          ) : (
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b-2 border-gray-300">
                  <th className="border-2 border-gray-300 px-4 py-3 text-left text-sm font-semibold text-gray-900">
                    ID
                  </th>
                  <th className="border-2 border-gray-300 px-4 py-3 text-left text-sm font-semibold text-gray-900">
                    Name
                  </th>
                  <th className="border-2 border-gray-300 px-4 py-3 text-left text-sm font-semibold text-gray-900">
                    Email
                  </th>
                  <th className="border-2 border-gray-300 px-4 py-3 text-left text-sm font-semibold text-gray-900">
                    Address
                  </th>
                  <th className="border-2 border-gray-300 px-4 py-3 text-left text-sm font-semibold text-gray-900">
                    Phone
                  </th>
                  <th className="border-2 border-gray-300 px-4 py-3 text-left text-sm font-semibold text-gray-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {usersData.map((user, index) => (
                  <tr
                    key={index}
                    className="border-b border-gray-200 hover:bg-gray-50"
                  >
                    <td className="border-2 border-gray-300 px-4 py-3 text-sm text-gray-900">
                      {user.id}
                    </td>
                    <td className="border-2 border-gray-300 px-4 py-3 text-sm text-gray-900">
                      {user.name}
                    </td>
                    <td className="border-2 border-gray-300 px-4 py-3 text-sm text-gray-900">
                      {user.email}
                    </td>
                    <td className="border-2 border-gray-300 px-4 py-3 text-sm text-gray-900">
                      {user.address}
                    </td>
                    <td className="border-2 border-gray-300 px-4 py-3 text-sm text-gray-900">
                      {user.phone_number}
                    </td>
                    <td className="border-2 border-gray-300 px-4 py-3 text-sm">
                      <form action={deleteUser}>
                        <input type="hidden" name="id" value={user.id} />
                        <button
                          type="submit"
                          className="rounded-md border border-red-300 px-3 py-1 text-sm font-medium text-white bg-red-500 hover:bg-red-600 transition"
                        >
                          Delete
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
