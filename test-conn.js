const { Pool, neonConfig } = require('@neondatabase/serverless');
const ws = require('ws');

neonConfig.webSocketConstructor = ws;

const connectionString = "postgresql://neondb_owner:npg_dmOatswU86nB@ep-royal-credit-a58vqtlk-pooler.us-east-2.aws.neon.tech/heal%20cancer?sslmode=require";

async function testConnection() {
  console.log("Testing connection string:", connectionString);
  const pool = new Pool({ connectionString });
  
  try {
    const client = await pool.connect();
    console.log("Connected successfully!");
    const res = await client.query('SELECT NOW()');
    console.log("Time from DB:", res.rows[0]);
    client.release();
  } catch (err) {
    console.error("Connection failed:", err);
  } finally {
    await pool.end();
  }
}

testConnection();
