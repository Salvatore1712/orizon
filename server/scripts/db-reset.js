import { ricreaDatabase } from "../db/ricrea.js";
await ricreaDatabase();
console.log(`Database pronto: ${process.env.DB_NAME}`);