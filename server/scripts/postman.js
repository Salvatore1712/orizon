import fs from "node:fs"
import path from "node:path"

// Turns the requests in http/requests.http (REST Client) into a Postman collection,
// with one folder per section (the lines ### ── NAME ──).

const httpFolder = path.join(import.meta.dirname, "..", "http")
const text = fs.readFileSync(path.join(httpFolder, "requests.http"), "utf8")

// The file's variables, such as @base = http://localhost:3000/api
const variables = [...text.matchAll(/^@(\w+)\s*=\s*(.+)$/gm)].map(([, key, value]) => ({ key, value: value.trim() }))

const folders = []
for (const block of text.split(/^(?=###)/m).filter((b) => b.startsWith("###"))) {
    const [firstLine, ...rest] = block.split("\n")
    const title = firstLine.slice(3).trim()

    // A line like «### ── PRODUCTS ───» opens a new folder
    const section = title.match(/^── (.+?) ─/)
    if (section) {
        folders.push({ name: section[1], item: [] })
        continue
    }

    // Then: the method line, the headers, an empty line, the body
    const lines = rest.filter((l) => !l.trim().startsWith("#"))
    while (lines.length > 0 && lines[0].trim() === "") lines.shift()
    if (lines.length === 0) continue

    const [method, url] = lines[0].trim().split(/\s+/)
    let i = 1
    const header = []
    for (; i < lines.length && lines[i].trim() !== ""; i++) {
        const [key, ...value] = lines[i].split(":")
        header.push({ key: key.trim(), value: value.join(":").trim() })
    }
    const body = lines.slice(i + 1).join("\n").trim()

    const request = { method, header, url }
    if (body) {
        request.body = { mode: "raw", raw: body, options: { raw: { language: "json" } } }
    }

    // Requests before any section go into a «General» folder
    if (folders.length === 0) folders.push({ name: "General", item: [] })
    folders.at(-1).item.push({ name: title, request })
}

const collection = {
    info: {
        name: "ORIZON API",
        description: "ORIZON API requests. Before running them: npm run db:reset, then npm run dev.",
        schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
    },
    variable: variables,
    item: folders,
}

fs.writeFileSync(path.join(httpFolder, "orizon.postman_collection.json"), JSON.stringify(collection, null, 2))

const requests = folders.reduce((total, f) => total + f.item.length, 0)
console.log(`Postman collection ready: ${requests} requests in ${folders.length} folders`)