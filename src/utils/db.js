import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

export async function saveLeadToDB(formType, data) {
  const query = `
    INSERT INTO leads (form_type, full_name, email, phone, data, status)
    VALUES ($1, $2, $3, $4, $5, 'new')
    RETURNING id;
  `;
  const values = [
    formType,
    data.fullName || "",
    data.email || "",
    data.phone || "",
    JSON.stringify(data),
  ];
  const result = await pool.query(query, values);
  return result.rows[0].id;
}

export async function updateLeadStatus(id, status) {
  await pool.query("UPDATE leads SET status = $1 WHERE id = $2", [status, id]);
}