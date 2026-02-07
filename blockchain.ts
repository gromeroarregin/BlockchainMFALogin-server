import { ethers } from "ethers";
import { Contract } from "ethers";

export class Blockchain {

  private url: any;
  private provider: any;
  private signer: any
  private abi = [
    "function contract_type () external view returns (bytes32)",
    "function owner () external view returns (address)",
    "function aditional () external view returns (address)"
  ]

  constructor(URL: any){
      this.url = URL;
      this.provider = new ethers.JsonRpcProvider(this.url);
      this.initSigner();
  }

  private async initSigner(){
    this.signer = await this.provider.getSigner();
  }

  async findContract(main: string, sec: string): Promise<string>{
    let result = '';
    let blocknum = await this.provider.getBlockNumber();
    console.log("bloques actuales en blockchain: " + blocknum);
    return new Promise(async (resolve, reject) => {
      //Block 0 es el inicial y no contiene transacciones
      let found = false;
      for (let i=1; (i <= blocknum) && (!found); i++){                          //Revisar Toda la blockchain de principio hasta encontrar (o fin)
        await this.provider.getBlock(i).then(async (block: any) => {            //Obtener Bloque
          if (block != undefined){
            for (const tx of block.transactions){                               //Obtener lista de transacciones del bloque (solo IDs)
              await block.getTransaction(tx).then(async (trans: any) => {       //Obtener detalles de la transacción
                if (trans.to === null){                                          //Contratos desplegados no tienen hash de destino asignado (contrario con Hardhat)
                  const receipt = await this.provider.getTransactionReceipt(trans.hash)  //Confirma que la tx es real (correctamente integrada a la red)
                  if (!receipt || !receipt.contractAddress) return;
                  const addr = receipt.contractAddress;                          //obtener la direccion del smart contract
                  const code = await this.provider.getCode(addr);                //Revisar que la direccion sea valida (puede estar revertida)
                  if (code === '0x') return;
                  let contract = new Contract(addr, this.abi, this.provider);         // Obtener contrato
                  try{
                    await contract["contract_type"]().then(async (conType: any) => {       //Si no es MFAcontract, la operación falla
                      let ctype = ethers.decodeBytes32String(conType);                    //Obtener valor desde bytes32
                      if (ctype == "MFA contract"){
                        await Promise.all([contract["owner"](), contract["aditional"]()])
                          .then(([dep, adi]) => {
                            //let lowerDep = dep.toLowerCase();                   //Utilizando username solo minusculas
                            //let lowerAdi = adi.toLowerCase();
                            //if (main == lowerDep){
                            if (main == dep){
                              //result = this.evalContract(sec, lowerAdi);
                              result = this.evalContract(sec, adi);
                              found = true;
                              resolve(result);
                            }
                          })
                      }
                      else{
                        console.log("El contrato no es de tipo MFA Contract");
                      }
                    })       
                  } catch (err){
                    console.log("No es un MFA contract");
                  }
                }
              })
            }
          }
        })
        if (i == blocknum){
          if (!found){
            result = 'NOT_FOUND';
          }
          resolve(result);
        }
      }
    });
  }

  async getContract(main: string, sec: string, address:string): Promise<string>{
    let result = '';
    let contract = new Contract(address, this.abi, this.provider);
    return new Promise(async (resolve, reject) => {
      try{
        await contract["contract_type"]().then(async (conType: any) => {       //Si no es MFAcontract, la operación falla
          let ctype = ethers.decodeBytes32String(conType);
          if (ctype == "MFA contract"){
            const results = await Promise.all([contract["owner"](), contract["aditional"]()])
              .then(([dep, adi]) => {
                //let lowerDep = dep.toLowerCase();           Utilizando username solo minusculas
                //let lowerAdi = adi.toLowerCase();
                //if (main == lowerDep){
                if (main == dep){
                  //result = this.evalContract(sec, lowerAdi);
                  result = this.evalContract(sec, adi);
                  resolve(result);
                }
                else{
                  result = 'NOT_FOUND';
                  resolve(result);
                }
              })
          }
          else{
            console.log("El contrato no es de tipo MFA Contract");
            resolve('NOT_FOUND');
          }
        })       
      } catch (err){
        console.log("No es un MFA contract o la direccion no es valida");
        resolve('NOT_FOUND');
      }
    });
  }

  private evalContract(sec: string, contract_sec: string): string{
    if (sec == contract_sec ){
      return 'MATCH';
    }
    else{
      console.log("found: ", contract_sec, "  expected: ", sec);
      return 'MISMATCH';
    }
  }
}