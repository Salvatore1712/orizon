import { pool } from "./src/db.js";
import { ProdottiRepository } from "./src/repository/ProdottiRepository.js";
const prodotti = new ProdottiRepository(pool);
console.log(await prodotti.tutti()); // i cinque viaggi, in ordine di nome
console.log(await prodotti.trova(2)); // { id: 2, nome: 'Vietnam: il Delta del Mekong…' }
console.log(await prodotti.trova(99)); // undefined
await pool.end(); // chiude le connessioni, così il programma finisce