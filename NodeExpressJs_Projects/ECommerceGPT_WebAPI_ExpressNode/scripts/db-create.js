import {
  ensureDatabases,
  dbName,
  closeAllDbs,
} from "../src/config/database.js";
import { DB_KEYS } from "../src/constants/index.js";
await ensureDatabases();
console.log("databases ready:\n  " + DB_KEYS.map(dbName).join("\n  "));
await closeAllDbs();
