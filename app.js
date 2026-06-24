import express from 'express';
import morgan from 'morgan';
import fileUpload from 'express-fileupload'; // <-- 1. Importamos la librería
import librosRoutes from './routes/libros.routes.js';

const app = express();
app.use(morgan('combined'));

// Middleware para procesar JSON
app.use(express.json());

// 2. Configuración global para la subida de archivos limitando a 20 MB 
app.use(fileUpload({
    limits: { fileSize: 20 * 1024 * 1024 }, // Límite estricto de 20 Megabytes 
    abortOnLimit: true, // Cancela la subida si excede el tamaño 
    responseOnLimit: "El archivo es demasiado grande. El límite permitido es de 20 MB."
}));

// Le decimos a la app que todas las rutas de "librosRoutes" empezarán con /api/libros
app.use('/api/libros', librosRoutes);

export default app;