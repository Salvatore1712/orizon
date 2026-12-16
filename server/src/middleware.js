// Logs every incoming request in the terminal
export function requestLogger(req, res, next) {
    const time = new Date().toLocaleTimeString("it-IT")
    console.log(`${time} - ${req.method} - ${req.originalUrl}`)
    next()
}

// Checks the :id parameter and saves it as a number in req.id
export function validateId(req, res, next){
    const id = Number(req.params.id)
    if(!Number.isInteger(id) || id <=0){
        return res.status(400).json({error: "The id must be an integer greater than 0"})
    }
    req.id = id
    next()
}

// Handles unexpected errors
export function errorHandler(err, req, res, next){
    if(err.type === "entity.parse.failed") {
        return res.status(400).json({error: "The request body is not valid JSON"})
    }
    console.error(err)
    res.status(500).json({error: "Internal server error"})
}