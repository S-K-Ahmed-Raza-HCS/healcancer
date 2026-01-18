
const { Pool } = require('@neondatabase/serverless');

async function test() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
      console.error("DATABASE_URL is not set");
      process.exit(1);
  }
  console.log("Testing connection string:", connectionString.replace(/:[^:]*@/, ':****@')); // Hide password

  const pool = new Pool({ connectionString });
  
  try {
    console.log("Attempting to connect...");
    const client = await pool.connect();
    console.log("Connected successfully!");
    const res = await client.query('SELECT NOW()');
    console.log("Database Time:", res.rows[0]);
    client.release();
  } catch (err) {
    console.error("Connection failed:", err);
  } finally {
    await pool.end();
  }
}

test();
