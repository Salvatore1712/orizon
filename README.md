# ORIZON

REST API for **Orizon**, a sustainable travel agency: medium and long trips in Asia and America,
honeymoons and tailor-made group trips. The API manages three resources: the **products** sold
(the trips), the **users** (the travellers) and the sales **orders**, each with its products and its users.

Project for the start2impact Node.js course.

## Technologies

- Node.js 22 and Express 5
- MySQL 8 with the `mysql2` package (prepared statements)
- Tests with `node:test` and `supertest`

## Structure

```
orizon/
└── server/
    ├── db/migrations.sql        the database structure (five tables)
    ├── db/seed.sql              the sample data
    ├── db/reset.js              recreates the database from migrations.sql and seed.sql
    ├── src/routes/              route declarations only
    ├── src/controllers/         request logic: validation, status codes, responses
    ├── src/repositories/        all the SQL, one class per table
    ├── src/middleware.js        request logger, id check, error handler
    ├── src/validation.js        input checks
    ├── http/                    API requests: requests.http (REST Client) and the Postman collection
    └── test/                    automated tests
```

Each request goes through three layers: the **route** sends it to a **controller**, which validates
the input and calls a **repository**, which runs the SQL.

## Setup

Requirements: Node.js 22 (22.12 or later) and MySQL 8 (for example with MAMP).

```bash
cd server
npm install
cp .env.example .env   # then set the MySQL port, user and password
npm run db:reset       # creates the orizon_db database from migrations.sql and seed.sql
npm run dev            # API on http://localhost:3000/api
```

In `.env.example` the MySQL port is `8889`, the MAMP default: with a standard MySQL installation
change it to `3306`.

As an alternative to `npm run db:reset`, run `db/migrations.sql` (then `db/seed.sql`)
on an empty database, for example with MySQL Workbench.

## Trying the API

- **Postman:** *Import* the file `server/http/orizon.postman_collection.json`. The collection has one
  folder per resource and the `base` variable (`http://localhost:3000/api`). The file is generated
  from `requests.http` with `npm run postman`.
- **VS Code:** with the REST Client extension, the file `server/http/requests.http`.

Run `npm run db:reset` before trying the requests, to start from the sample data.

## Endpoints

| Method | Address | What it does | Responses |
|---|---|---|---|
| GET | `/api/products` | List of products | 200 |
| GET | `/api/products/:id` | One product | 200, 400, 404 |
| POST | `/api/products` | New product `{ "name" }` | 201, 400, 409 |
| PUT | `/api/products/:id` | Update a product | 200, 400, 404, 409 |
| DELETE | `/api/products/:id` | Delete a product | 204, 400, 404, 409 |
| GET | `/api/users` | List of users | 200 |
| GET | `/api/users/:id` | One user | 200, 400, 404 |
| POST | `/api/users` | New user `{ "firstName", "lastName", "email" }` | 201, 400, 409 |
| PUT | `/api/users/:id` | Update a user | 200, 400, 404, 409 |
| DELETE | `/api/users/:id` | Delete a user | 204, 400, 404, 409 |
| GET | `/api/orders` | All orders, **each with its products and users**, with the optional filters `?date=YYYY-MM-DD` and `?product=ID` | 200, 400 |
| GET | `/api/orders/:id` | One order, with its products and users | 200, 400, 404 |
| POST | `/api/orders` | New order `{ "productIds": [id…], "userIds": [id…] }` | 201, 400 |
| PUT | `/api/orders/:id` | Replace the products and users of an order | 200, 400, 404 |
| DELETE | `/api/orders/:id` | Delete an order | 204, 400, 404 |

Errors always have the shape `{ "error": "message" }`.

### Orders: products and users in every order

Every order in the response contains the full list of its products and its users, both in the
list (`GET /api/orders`, filters included) and in the detail (`GET /api/orders/:id`).
For example, `GET /api/orders?product=1` with the sample data:

```json
[
  {
    "id": 3,
    "createdAt": "2026-11-18 10:27:00",
    "products": [
      { "id": 1, "name": "Rural Japan: the Kumano Kodo and minshuku hospitality" }
    ],
    "users": [
      { "id": 4, "firstName": "Luca", "lastName": "Moretti", "email": "luca.moretti@orizon.test" }
    ]
  },
  {
    "id": 1,
    "createdAt": "2026-11-10 09:30:00",
    "products": [
      { "id": 1, "name": "Rural Japan: the Kumano Kodo and minshuku hospitality" },
      { "id": 2, "name": "Vietnam: the Mekong Delta with local communities" }
    ],
    "users": [
      { "id": 1, "firstName": "Giulia", "lastName": "Neri", "email": "giulia.neri@orizon.test" },
      { "id": 2, "firstName": "Marco", "lastName": "Ferri", "email": "marco.ferri@orizon.test" }
    ]
  }
]
```

The SQL builds the two lists directly: for each order, a subquery joins the junction table
`order_products` with `products` and collects the rows into a JSON array with `JSON_ARRAYAGG`
(the same for `order_users` and `users`). The product filter uses `EXISTS`, so each order found
keeps **all** its products, not only the filtered one.

## Security

All queries use prepared statements (`execute` in mysql2, with `?` placeholders): values sent by the
client never become part of the SQL text. Ids, body fields and filters are validated before
reaching the database. Creating and updating an order writes three tables inside a transaction:
if a product or user does not exist, everything is rolled back.

## Tests

```bash
cd server
npm test   # ten automated tests, on a separate database (orizon_test)
```