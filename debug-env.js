
// require('dotenv').config(); - using node --env-file=.env
const { Pool } = require('@neondatabase/serverless');
const ws = require('ws');

// Mock websocket if needed, though Pool validation happens before
// const { neonConfig } = require('@neondatabase/serverless');
// neonConfig.webSocketConstructor = ws; // Not strictly needed for URL parsing check

const url = process.env.DATABASE_URL;
console.log("Raw DATABASE_URL from process.env:", url);
console.log("Type:", typeof url);
console.log("Length:", url ? url.length : 0);
console.log("First char code:", url ? url.charCodeAt(0) : 'N/A');
console.log("Last char code:", url ? url.charCodeAt(url.length - 1) : 'N/A');

if (url) {
    try {
        new URL(url);
        console.log("Node URL parse: Success");
    } catch (e) {
        console.error("Node URL parse failed:", e.message);
    }

    try {
        const pool = new Pool({ connectionString: url });
        console.log("Pool instantiation: Success");
    } catch (e) {
        console.error("Pool instantiation failed:", e.message);
    }
}
