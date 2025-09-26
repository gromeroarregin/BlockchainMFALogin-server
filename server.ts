import * as dotenv from 'dotenv';
import { Blockchain } from './blockchain.ts';

import express from 'express';
import cors from 'cors';

//const express = require('express');
//const cors = require('cors');
//const mysql = require('mysql2');


//Dotenv Config
dotenv.config();

//Express Config
const server = express();
const PORT = process.env.LISTEN_PORT;

const allowedList = process.env.ALLOWED_ORIGINS;
let allowedOrigins: string[] = [];
if (allowedList){
    allowedOrigins = allowedList.split(',');
}

//MySQL Config
/*const pool = mysql.createPool({    //User only has read/write perms
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_SCHEMA
})*/

//Blockchain Start
let eth: any// = new Blockchain(process.env.BLOCKCHAIN_URL);



//DB Functions
/*async function getStatus(alias: any){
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
}*/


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



//TESTING VARIABLES                              BORRAR EN PROD!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
var currentAlias: any;
var currentMain: any;
var currentSec: any;
var status: any;




//Express Endpoints Functions

server.use(express.json());  //Utiliza next() implicito

//GET: envía parametros por la URL (Nada de información sensible!!!), idempotente

server.get('/login/:alias', (req: any, res: any)=>{  //App principal y verificadora reciben el estado del login
    //let status = '';
    const receivedAlias = req.params.alias;     //req.query.x para parametros en URL (localhost:3000/?x=y)
    console.log("GET status endpoint for: ", receivedAlias);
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

    //Response    
    res.setHeader("Content-Type", "application/json");
    if (receivedAlias == currentAlias)
        res.status(200).json({ login_status: status });
    else
        res.status(404).json({ message: "Alias no coincide" })
})

server.get('/key/:alias', (req: any, res: any)=>{   //App verificadora recibe clave publica inicial con el alias
    let main = '';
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
    if (receivedParam == currentAlias){
        main = currentMain;
        status = 'VERIFYING';
    }

    //Response
    res.setHeader("Content-Type", "application/json");
    if (main != '')
        res.status(200).json({ message: "Recieved Data: ", mainKey: main });
    else
        res.status(400).json({ message: "Alias does not exist" });
})

//POST: envía datos en el cuerpo del mensaje (más capacidad, sin exponer en la URL), no idempotente

server.post('/login', (req: any, res: any)=>{   //App principal envía los datos para registrar el login
    let result = '';
    const receivedAlias = req.body.alias;
    const recievedMain = req.body.main;
    currentAlias = receivedAlias;
    currentMain = recievedMain;
    status = 'WAIT';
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
    result = 'Login Attempt Created';

    //Evaluate Collisions TODO
    //Response
    res.setHeader("Content-Type", "application/json");
    res.status(200).json({ completed: result });
})

async function evalStatus(main: string, sec: string, address?: string): Promise<string>{
    if (address){
        console.log("Getting contract Directly");
        return eth.getContract(main, sec, address);
    }
    else{
        console.log("Browsing for contract");
        return eth.findContract(main, sec);
    }
}


//PUT: Altera un recurso existente o lo crea si no existe, envía datos por el cuerpo, idempotente

server.put('/login/:alias', (req: any, res: any)=>{    //App envía la direccion de doble factor
    let code = 418;
    let response = '';
    const receivedAlias = req.params.alias;
    const receivedSec = req.body.sec;
    const address = req.body.address;
    currentSec = receivedSec;
    console.log("PUT login endpoint for:");
    console.log(receivedAlias);

    //Response
    res.setHeader("Content-Type", "application/json");
    if (receivedAlias == currentAlias){
        evalStatus(currentMain, currentSec, address).then((res: any) => {
            switch (res){
                case 'MATCH':{
                    status = 'OK'
                    res.status(200).json({ message: "Access Granted", account: currentMain });
                }
                break;
                case 'MISMATCH':{
                    res.status(403).json({ message: "Additional account mismatch", mainAccount: currentMain, secAccount: currentSec });
                }
                break;
                case 'NOT_FOUND':{
                    res.status(404).json({ message: "Contract not Found", mainAccount: currentMain, lookAddress: address });
                }
                break;
                default:{
                    res.status(500).json({ message: "Server Error, Alias match", mainAccount: currentMain, secAccount: currentSec, lookaddress: address})
                }
            }
        })
    }
    else{
        if (receivedAlias == 'expire')
            status = 'EXPIRED';
        if (receivedAlias == 'ok')
            status = 'OK';
        if (receivedAlias == 'verif')
            status = 'VERIFYING';
        res.status(401).json({ message: "Alias mismatch", lookAlias: receivedAlias, expected: currentAlias });
    }
})

server.put('/key/:state', (req: any, res: any) =>{           //TESTING!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
    const receivedStatus = req.params.state;
    console.log("Actualizando estado a: ", receivedStatus);
    status = receivedStatus;
    res.setHeader("Content-Type", "application/json");
    res.status(200).json({ message: "Realizado" });
})


//DELETE: Elimina un recurso, no hace cambios si no existe, idempotente

server.delete('/login/:alias', (req: any, res: any)=>{  //App principal elimina el recurso luego de leerlo
    const receivedAlias = req.params.alias;
    console.log("DELETE login endpoint for:");
    console.log(receivedAlias);

    //Response
    res.setHeader("Content-Type", "application/json");
    if (receivedAlias == currentAlias){
        currentAlias = '';
        currentMain = '';
        currentSec = '';
        status = '';
        res.status(200).json({ message: "Recieved Data: ", data: receivedAlias });
    }
    else
        res.status(404).json({ message: "Alias Not Found: ", data: receivedAlias });
})


//Express Init

server.listen(PORT, (error: any) =>{
    if (!error)
        console.log("BlockchainMFA Server is successfully running, listening on port: " + PORT);
    else
        console.log("Error Ocurred: " + error);
})