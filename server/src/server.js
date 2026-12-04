//import app.js
import app from "./app.js";

//porta in env file o 3000
const porta = Number(process.env.PORT) || 3000

//server in ascolto
app.listen(porta, (errore)=> {
    if(errore) throw errore
    console.log(`server in ascolto su http://localhost:${porta}`)
})