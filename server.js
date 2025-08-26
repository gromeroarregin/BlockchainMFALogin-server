const express = require('express');
const cors = require('cors');

const server = express();
const PORT = 3000;

const allowedOrigins = ["http://localhost:4200", "http://localhost:4201"]


// CORS Config

server.use(cors({
    origin: allowedOrigins
}));

server.use((req, res, next) => {
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();  //Los middleware personalizados deben llamar a next(), al igual que un HTTP que no responde a una petición
})


//Ejemplos

/*server.get('/', (req, res)=>{
    res.status(200);
    res.send("Welcome to root URL of Server");
});*/

/*server.get('/hello', (req, res)=>{
    res.set('Content-Type', 'text/html');
    res.status(200).send("<h1>Hello There!</h1>");
});*/

server.use(express.json());  //Utiliza next() implicito

//GET: envía parametros por la URL (Nada de información sensible!!!), idempotente

server.get('/login/:alias', (req, res)=>{  //App principal y verificadora reciben el estado del login
    let status = '';
    const receivedParam = req.params.alias;     //req.query.x para parametros en URL (localhost:3000/?x=y)
    console.log("GET status endpoint for:");
    console.log(receivedParam);
    //Logica SQL
    res.setHeader("Content-Type", "application/json");
    res.status(200).json({ login_status: status });
})

server.get('/key/:alias', (req, res)=>{   //App verificadora recibe clave publica inicial con el alias
    let key = '';
    const receivedParam = req.params.alias;
    console.log("GET Public key endpoint for:");
    console.log(receivedParam);
    //Logica SQL
    res.setHeader("Content-Type", "application/json");
    res.status(200).json({ message: "Recieved Data: ", data: receivedData });
})

//POST: envía datos en el cuerpo del mensaje (más capacidad, sin exponer en la URL), no idempotente

server.post('/login', (req, res)=>{   //App principal envía los datos para registrar el login
    const receivedAlias = req.body.alias;
    const recievedMain = req.body.main;
    console.log("POST login endpoint message body:");
    console.log(req.body);
    //Logica SQL
    res.setHeader("Content-Type", "application/json");
    res.status(200).json({ message: "Recieved Data: ", data: req.body });
})

//PUT: Altera un recurso existente o lo crea si no existe, envía datos por el cuerpo, idempotente

server.put('/login/:alias', (req, res)=>{    //App verificadora confirma el doble factor
    const receivedParam = req.params.alias;
    console.log("PUT login endpoint for:");
    console.log(receivedParam);
    res.setHeader("Content-Type", "application/json");
    res.status(200).json({ message: "Recieved Data: ", data: receivedParam });
})


//DELETE: Elimina un recurso, no hace cambios si no existe, idempotente

server.delete('/login/:alias', (req, res)=>{  //App principal elimina el recurso luego de leerlo
    const receivedParam = req.params.alias;
    console.log("DELETE login endpoint for:");
    console.log(receivedParam);
    res.setHeader("Content-Type", "application/json");
    res.status(200).json({ message: "Recieved Data: ", data: receivedParam });
})

server.listen(PORT, (error) =>{
    if (!error)
        console.log("BlockchainMFA Server is successfully running, listening on port: " + PORT);
    else
        console.log("Error Ocurred: " + error);
})