import { migrateAll } from "../src/config/migrator.js";
import { closeAllDbs } from "../src/config/database.js";
const r = await migrateAll();
console.log(JSON.stringify(r, null, 1));
await closeAllDbs();
