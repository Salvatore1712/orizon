import fs from "node:fs";
import path from "node:path";

// Trasforma le prove di http/prove.http (REST Client) in una collezione Postman,
// con una cartella per ogni sezione (le righe ### ── NOME ──).

const cartellaHttp = path.join(import.meta.dirname, "..", "http");
const testo = fs.readFileSync(path.join(cartellaHttp, "prove.http"), "utf8");

// Le variabili del file, come @base = http://localhost:3000/api
const variabili = [...testo.matchAll(/^@(\w+)\s*=\s*(.+)$/gm)].map(([, key, value]) => ({ key, value: value.trim() }));

const cartelle = [];
for (const blocco of testo.split(/^(?=###)/m).filter((b) => b.startsWith("###"))) {
    const [primaRiga, ...resto] = blocco.split("\n");
    const titolo = primaRiga.slice(3).trim();

    // Una riga «### ── PRODOTTI ───» apre una nuova cartella
    const sezione = titolo.match(/^── (.+?) ─/);
    if (sezione) {
        cartelle.push({ name: sezione[1], item: [] });
        continue;
    }

    // Poi: la riga del metodo, le intestazioni, una riga vuota, il corpo
    const righe = resto.filter((r) => !r.trim().startsWith("#"));
    while (righe.length > 0 && righe[0].trim() === "") righe.shift();
    if (righe.length === 0) continue;

    const [metodo, indirizzo] = righe[0].trim().split(/\s+/);
    let i = 1;
    const header = [];
    for (; i < righe.length && righe[i].trim() !== ""; i++) {
        const [key, ...valore] = righe[i].split(":");
        header.push({ key: key.trim(), value: valore.join(":").trim() });
    }
    const corpo = righe.slice(i + 1).join("\n").trim();

    const request = { method: metodo, header, url: indirizzo };
    if (corpo) {
        request.body = { mode: "raw", raw: corpo, options: { raw: { language: "json" } } };
    }

    // Richieste prima di ogni sezione: finiscono in una cartella «Generale»
    if (cartelle.length === 0) cartelle.push({ name: "Generale", item: [] });
    cartelle.at(-1).item.push({ name: titolo, request });
}

const collezione = {
    info: {
        name: "ORIZON API",
        description: "Le prove dell'API di ORIZON. Prima di eseguirle: npm run db:reset, poi npm run dev.",
        schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
    },
    variable: variabili,
    item: cartelle,
};

fs.writeFileSync(path.join(cartellaHttp, "orizon.postman_collection.json"), JSON.stringify(collezione, null, 2));

const richieste = cartelle.reduce((totale, c) => totale + c.item.length, 0);
console.log(`Collezione Postman pronta: ${richieste} richieste in ${cartelle.length} cartelle`);
