import app from "./app.js"

// port from the .env file, or 3000
const port = Number(process.env.PORT) || 3000

// server listening
app.listen(port, (err) => {
    if (err) throw err
    console.log(`Server listening on http://localhost:${port}`)
})