import express from 'express';
import cors from 'cors';
import usuarioRoutes from './routes/usuarioRoutes.js';


const app = express();
const port = 3000;


// Middleware para habilitar CORS
app.use(cors({
    origin: '*', // Permitir solicitudes desde cualquier origen
    methods: ['GET', 'POST', 'PUT', 'DELETE'], // Permitir métodos HTTP específicos
    allowedHeaders: ['Content-Type', 'Authorization'] // Permitir encabezados específicos
}));

//middleware 
app.use(express.json());




app.use('/api/usuarios', usuarioRoutes);

app.listen(port, () => {
    console.log(`Servidor corriendo en http://localhost:${port}`);
})





