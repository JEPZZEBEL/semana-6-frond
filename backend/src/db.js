import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const file = path.join(__dirname, "db.json");
const adapter = new JSONFile(file);

export const db = new Low(adapter, { requests: [], lastId: 1117 });

export async function initDb() {
  await db.read();
  db.data ||= { requests: [], lastId: 1117 };
  await db.write();
}
