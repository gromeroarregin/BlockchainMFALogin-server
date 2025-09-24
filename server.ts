const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const server = express();
const PORT = 3000;

const allowedOrigins = ["http://localhost:4200", "http://localhost:4201"]

//MySQL Config
const pool = mysql.createPool({    //User only has read/write perms
    host: 'localhost',
    user: 'login-admin',
    password: 'root',
    database: 'mfa_login'
})

var currentAlias;
var currentMain;
var currentSec;


async function getStatus(alias: any){
    let DB;
    try{
        DB = await pool.getConnection();
        const [rows, fields] = await DB.execute(
            'CALL getStatus(?)',
            [alias]
        );
        return rows[0].Status;
    } catch (err){
        console.error("Error on getStatus sproc: ", err);
        throw err;
    } finally {
        if (DB) DB.release();
    }
}

async function getMain(alias: any){
    let DB;
    try{
        DB = await pool.getConnection();
        const [rows, fields] = await DB.execute(
            'CALL getMain(?)',
            [alias]
        );
        return rows[0].Mainkey;
    } catch (err){
        console.error("Error on getMain sproc: ", err);
        throw err;
    } finally {
        if (DB) DB.release();
    }
}

async function createLogin(alias: any, main: any) {
    let DB;
    try{
        DB = await pool.getConnection();
        const [rows, fields] = await DB.execute(
            'CALL createUser(?, ?)',
            [alias, main]
        );
        return true;
    } catch (err){
        console.error("Error on createLogin sproc: ", err);
        return false;
    } finally {
        if (DB) DB.release();
    }
}


/*DB.query('SELECT * FROM currentlogin', (err, rows, fields) => {
    if (err)
        throw err
    console.log(rows)
})*/




// CORS Config

server.use(cors({
    origin: allowedOrigins
}));

server.use((req: any, res: any, next: any) => {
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

server.get('/login/:alias', (req: any, res: any)=>{  //App principal y verificadora reciben el estado del login
    let status = '';
    const receivedParam = req.params.alias;     //req.query.x para parametros en URL (localhost:3000/?x=y)
    console.log("GET status endpoint for:");
    console.log(receivedParam);
    //Logica SQL
    /*getStatus().then(result => {
        status = result;
        //Response
        res.setHeader("Content-Type", "application/json");
        res.status(200).json({ login_status: status });
    })
    .catch(err => {
        res.status(406).json({ error: err })
    })*/
    res.setHeader("Content-Type", "application/json");
    res.status(200).json({ login_status: status });
})

server.get('/key/:alias', (req: any, res: any)=>{   //App verificadora recibe clave publica inicial con el alias
    let key = '';
    const receivedParam = req.params.alias;
    console.log("GET Public key endpoint for:");
    console.log(receivedParam);
    //Logica SQL
    /*getMain().then(result => {
        key = result;
        //Response
        res.setHeader("Content-Type", "application/json");
        res.status(200).json({ message: "Recieved Data: ", Mainkey: key });
    })
    .catch(err => {
        res.status(406).json({ error: err })
    })*/
    res.setHeader("Content-Type", "application/json");
    res.status(200).json({ message: "Recieved Data: ", Mainkey: key });
})

//POST: envía datos en el cuerpo del mensaje (más capacidad, sin exponer en la URL), no idempotente

server.post('/login', (req: any, res: any)=>{   //App principal envía los datos para registrar el login
    let result = '';
    const receivedAlias = req.body.alias;
    const recievedMain = req.body.main;
    currentAlias = receivedAlias;
    currentMain = recievedMain;
    console.log("POST login endpoint message body:");
    console.log(req.body);
    //Logica SQL
    /*createLogin(receivedAlias, recievedMain).then(result => {
        res.setHeader("Content-Type", "application/json");
        res.status(200).json({ completed: result });
    })
    .catch(err => {
        res.status(406).json({ error: err })
    })*/
    res.setHeader("Content-Type", "application/json");
    res.status(200).json({ completed: result });
    
})

//PUT: Altera un recurso existente o lo crea si no existe, envía datos por el cuerpo, idempotente

server.put('/login/:alias', (req: any, res: any)=>{    //App envía la direccion de doble factor
    const receivedParam = req.params.alias;
    currentSec = receivedParam;
    console.log("PUT login endpoint for:");
    console.log(receivedParam);
    res.setHeader("Content-Type", "application/json");
    res.status(200).json({ message: "Recieved Data: ", data: receivedParam });
})


//DELETE: Elimina un recurso, no hace cambios si no existe, idempotente

server.delete('/login/:alias', (req: any, res: any)=>{  //App principal elimina el recurso luego de leerlo
    const receivedParam = req.params.alias;
    console.log("DELETE login endpoint for:");
    console.log(receivedParam);
    res.setHeader("Content-Type", "application/json");
    res.status(200).json({ message: "Recieved Data: ", data: receivedParam });
})

server.listen(PORT, (error: any) =>{
    if (!error)
        console.log("BlockchainMFA Server is successfully running, listening on port: " + PORT);
    else
        console.log("Error Ocurred: " + error);
})