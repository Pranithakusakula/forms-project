import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 1,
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
  const result = await pool.query(
    "UPDATE leads SET status = $1 WHERE id = $2 RETURNING id, status",
    [status, id]
  );
  return result.rows[0] || null;
}

export async function saveLeadTriage(id, triage) {
  await pool.query(
    `UPDATE leads
     SET triage_category = $1,
         triage_priority = $2,
         spam_likelihood = $3,
         triage_summary = $4,
         suggested_reply = $5
     WHERE id = $6`,
    [
      triage.category,
      triage.priority,
      triage.spam_likelihood,
      triage.summary,
      triage.suggested_reply,
      id,
    ]
  );
}

export async function getLeads() {
  const result = await pool.query(`
    SELECT id, form_type, full_name, email, phone, status,
           triage_category, triage_priority, spam_likelihood,
           triage_summary, suggested_reply, data
    FROM leads
    ORDER BY CASE triage_priority
               WHEN 'high' THEN 0
               WHEN 'medium' THEN 1
               WHEN 'low' THEN 2
               ELSE 3
             END,
             id DESC
    LIMIT 100
  `);
  return result.rows;
}
