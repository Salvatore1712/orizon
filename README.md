# ORIZON
API REST per **Orizon**, agenzia di viaggi sostenibili: viaggi di media e lunga durata in Asia e in
America,
viaggi di nozze e viaggi di gruppo su misura. L'API gestisce tre risorse: i **prodotti** venduti (i
viaggi),
l'anagrafica degli **utenti** (i viaggiatori) e gli **ordini** di vendita, ognuno con i suoi viaggi
e i suoi viaggiatori.
Progetto per il corso Node.js di start2impact.
## Tecnologie
- Node.js 22 ed Express 5
- MySQL 8 con il pacchetto `mysql2` (prepared statements)
- Test con `node:test` e `supertest`
## Struttura
```
orizon/
└── server/
├── db/migrations.sql la struttura del database (le cinque tabelle)
├── db/seed.sql i dati di esempio
├── src/ rotte, middleware, classi repository
├── http/ le prove dell'API: prove.http (REST Client) e la collezione Postman
└── test/ test automatici
```
## Avvio
Requisiti: Node.js 22 (22.12 o successivo) e MySQL 8 (per esempio con MAMP).
```bash
cd server
npm install
cp .env.example .env # poi adatta porta, utente e password di MySQL
npm run db:reset # crea il database orizon_db con migrations.sql e seed.sql
npm run dev # API su http://localhost:3000/api
```
Nel file `.env.example` la porta di MySQL è `8889`, quella predefinita di MAMP: con un'installazione
standard di MySQL va cambiata in `3306`.
In alternativa a `npm run db:reset`, la struttura si ricrea eseguendo `db/migrations.sql`
(e poi `db/seed.sql`) in un database vuoto, per esempio con MySQL Workbench.
## Provare l'API
- **Postman:** *Import* del file `server/http/orizon.postman_collection.json`. La collezione ha una
cartella
per risorsa e la variabile `base` (`http://localhost:3000/api`). Il file si rigenera da
`prove.http`
con `npm run postman`.
- **VS Code:** con l'estensione REST Client, il file `server/http/prove.http`.
Prima delle prove conviene ripartire dai dati di esempio con `npm run db:reset`.
## Endpoint
| Metodo | Indirizzo | Che cosa fa | Risposte |
|---|---|---|---|
| GET | `/api/prodotti` | Elenco dei prodotti | 200 |
| GET | `/api/prodotti/:id` | Un prodotto | 200, 400, 404 |
| POST | `/api/prodotti` | Nuovo prodotto `{ "nome" }` | 201, 400, 409 |
| PUT | `/api/prodotti/:id` | Modifica del prodotto | 200, 400, 404, 409 |
| DELETE | `/api/prodotti/:id` | Eliminazione | 204, 400, 404, 409 |
| GET | `/api/utenti` | Elenco degli utenti | 200 |
| GET | `/api/utenti/:id` | Un utente | 200, 400, 404 |
| POST | `/api/utenti` | Nuovo utente `{ "nome", "cognome", "email" }` | 201, 400, 409 |
| PUT | `/api/utenti/:id` | Modifica dell'anagrafica | 200, 400, 404, 409 |
| DELETE | `/api/utenti/:id` | Eliminazione | 204, 400, 404, 409 |
| GET | `/api/ordini` | Tutti gli ordini, con i filtri `?data=AAAA-MM-GG` e `?prodotto=ID` | 200,
400 |
| GET | `/api/ordini/:id` | Un ordine, con i suoi prodotti e utenti | 200, 400, 404 |
| POST | `/api/ordini` | Nuovo ordine `{ "prodotti": [id…], "utenti": [id…] }` | 201, 400 |
| PUT | `/api/ordini/:id` | Sostituisce prodotti e utenti dell'ordine | 200, 400, 404 |
| DELETE | `/api/ordini/:id` | Eliminazione | 204, 400, 404 |
Gli errori hanno sempre la forma `{ "errore": "messaggio" }`. Tutte le query usano prepared
statement
(`execute` di mysql2, con i segnaposto `?`), e gli id e i filtri sono validati prima di arrivare al
database.
## Test
```bash
cd server
npm test # otto test automatici, su un database separato (orizon_test)
```