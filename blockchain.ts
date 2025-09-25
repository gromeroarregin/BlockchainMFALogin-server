import { ethers } from "ethers";
import { Contract } from "ethers";

export enum MFAStatus{
  match = 'MATCH',
  mismatch = 'MISMATCH',
  notFound = 'NOT_FOUND',
}

export class Blockchain {

  private url: any;
  private provider: any;
  private signer: any
  private abi = [
    "function contractType () external view returns (string memory)",
    "function getDeployer () external view returns (string memory)",
    "function getAditional () external view returns (string memory)"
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
    //Block 0 es el inicial y no contiene transacciones
    let found = false;
    for (let i=1; (i <= blocknum) && (!found); i++){                    //Revisar Toda la blockchain de principio hasta encontrar (o fin)
      this.provider.getBlock(i).then((block: any) => {                  //Obtener Bloque
        if (block != undefined){
          for (const tx of block.transactions){                         //Obtener lista de transacciones del bloque (solo IDs)
            block.getTransaction(tx).then(async (trans: any) => {       //Obtener detalles de la transacción
              if (trans.to != null){                                    //Transacciones intermedias no tienen hash de destino asignado 
                let contract = new Contract(trans.to, this.abi, this.provider);         // Obtener contrato
                try{
                  await contract["contractType"]().then(async (conType: any) => {       //Si no es MFAcontract, la operación falla
                    if (conType == "MFA contract"){
                      const results = await Promise.all([contract["getDeployer"](), contract["getAditional"]()])
                        .then(([dep, adi]) => {
                          if (main == dep){
                            result = this.evalContract(sec, adi);
                            found = true;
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
    }
    if (!found){
      result = MFAStatus.notFound;
    }
    return result;
  }

  async getContract(main: string, sec: string, address:string): Promise<string>{
    let result = '';
    let found = false;
    let contract = new Contract(address, this.abi, this.provider);
    try{
      await contract["contractType"]().then(async (conType: any) => {       //Si no es MFAcontract, la operación falla
        if (conType == "MFA contract"){
          const results = await Promise.all([contract["getDeployer"](), contract["getAditional"]()])
            .then(([dep, adi]) => {
              if (main == dep){
                result = this.evalContract(sec, adi);
                found = true;
              }
            })
        }
        else{
          console.log("El contrato no es de tipo MFA Contract");
        }
      })       
    } catch (err){
      console.log("No es un MFA contract o la direccion no es valida");
    }
    if (!found){
      result = MFAStatus.notFound;
    }
    return result;
  }

  private evalContract(sec: string, contract_sec: string): string{
    if (sec == contract_sec ){
      return MFAStatus.match;
    }
    else{
      return MFAStatus.mismatch;
    }
  }
}