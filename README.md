# Login-Server

Login-Server es un servidor Express para ser utilizado por aplicaciones MFA basadas en blockchain.

## Installation

Utilizar NPM, PNPM, Yarn u otro gestor para instalar desde el directorio raiz

```bash
PNPM install
```

Definir las siguientes variables de entorno dentro de un archivo .env en la raiz

```bash
#Express config
LISTEN_PORT=''
ALLOWED_ORIGINS=''

#Database config
DB_HOST=''
DB_USER=''
DB_PASS=''
DB_SCHEMA=''

#Blockchain Config
BLOCKCHAIN_URL=''
```


## Usage (Example)

Conectar con este backend a través de los siguientes endpoints:

1. /login
    * GET (Obtener estado del intento de login)
    * POST (Crear un intento de login)
    * DELETE (Eliminar un intento de login)
    * PUT (Enviar información para verificar doble factor)

2. /key
    * GET (Obtener direccion principal a través de un alias)

## Contributing


## License