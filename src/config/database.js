import dotenv from 'dotenv';
import mysql from 'mysql2';

dotenv.config();

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
})

connection.connect((error) =>{ 
    if(error){
        console.error('Error al conectar a MySQL', error);
    } else {
        console.log('Conectado exitosamente');
    }
})

export default connection;
