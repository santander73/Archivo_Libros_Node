import express from 'express';
const router = express.Router();
// Importamos la lógica desde nuestro servicio
import { leerDatos, guardarDatos } from '../services/libros.service.js';
//import { validarCamposLibro } from '../middlewares/validarLibro.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. GET: Obtener todos (limitado a 10)
router.get('/', (req, res) => {
    try {
        const libros = leerDatos();
        const primerosDiez = libros.slice(0, 10);
        res.status(200).json(primerosDiez);
    } catch (error) {
        console.log("Error al obtener los libros:", error);
        res.status(500).json({ mensaje: "Error interno del servidor" });
    }
});

// 2. GET: Obtener por ID
router.get('/:id', (req, res) => {
    try {
        const libros = leerDatos();
        const idParam = parseInt(req.params.id);
        const libro = libros.find(l => l.id === idParam);

        if (libro) {
            res.status(200).json(libro);
        } else {
            res.status(404).json({ mensaje: "Libro no encontrado" });
        }
    } catch (error) {
        console.log("Error al buscar el libro:", error);
        res.status(500).json({ mensaje: "Error interno del servidor" });
    }
});

// 3. POST: Agregar nuevo
router.post('/', (req, res) => {
    try {
        const libros = leerDatos();
        const nuevoLibro = req.body;
        nuevoLibro.id = libros.length > 0 ? libros[libros.length - 1].id + 1 : 1;

        libros.push(nuevoLibro);
        guardarDatos(libros);
        res.status(201).json({ mensaje: "Libro agregado con éxito", libro: nuevoLibro });
    } catch (error) {
        console.log("Error al agregar el libro:", error);
        res.status(500).json({ mensaje: "Error al procesar la solicitud" });
    }
});

// 4. PUT: Modificar existente
router.put('/:id', (req, res) => {
    try {
        const libros = leerDatos();
        const idParam = parseInt(req.params.id);
        const indice = libros.findIndex(l => l.id === idParam);

        if (indice !== -1) {
            libros[indice] = { ...libros[indice], ...req.body, id: idParam };
            guardarDatos(libros);
            res.status(200).json({ mensaje: "Libro actualizado", libro: libros[indice] });
        } else {
            res.status(404).json({ mensaje: "Libro a modificar no encontrado" });
        }
    } catch (error) {
        console.log("Error al modificar el libro:", error);
        res.status(500).json({ mensaje: "Error interno del servidor" });
    }
});

// 5. DELETE: Eliminar
router.delete('/:id', (req, res) => {
    try {
        let libros = leerDatos();
        const idParam = parseInt(req.params.id);
        const librosFiltrados = libros.filter(l => l.id !== idParam);

        if (libros.length !== librosFiltrados.length) {
            guardarDatos(librosFiltrados);
            res.status(200).json({ mensaje: "Libro eliminado correctamente" });
        } else {
            res.status(404).json({ mensaje: "Libro a eliminar no encontrado" });
        }
    } catch (error) {
        console.log("Error al eliminar el libro:", error);
        res.status(500).json({ mensaje: "Error interno del servidor" });
    }
});

// 6. GET /files
router.get('/files', (req, res) => {
    // Apuntamos a la carpeta uploads en la raíz del proyecto
    const rutaUploads = path.join(__dirname, '../uploads');

    fs.readdir(rutaUploads, (error, archivos) => {
        if (error) {
            console.error("Error al leer la carpeta uploads:", error);
            return res.status(500).json({ mensaje: "No se pudo leer el directorio de archivos" });
        }
        // Retorna el listado de archivos almacenados 
        res.status(200).json(archivos);
    });
});


//7. POST /upload
router.post('/upload', (req, res) => {
    try {
        // Validamos si efectivamente se envió un archivo
        if (!req.files || Object.keys(req.files).length === 0) {
            return res.status(400).json({ mensaje: "No se ha seleccionado ningún archivo para subir." });
        }

        // 'archivoSciFi' es el nombre que usaremos en la Key de Postman / Formulario
        const archivo = req.files.archivoSciFi;
        const rutaDestino = path.join(__dirname, '../uploads/', archivo.name);

        // Movemos el archivo a nuestra carpeta local [cite: 6]
        archivo.mv(rutaDestino, (err) => {
            if (err) {
                console.error("Error al mover el archivo:", err);
                return res.status(500).json({ mensaje: "Error al guardar el archivo." });
            }

            res.status(201).json({
                mensaje: "Archivo subido exitosamente con un límite seguro de 20 MB ",
                nombreArchivo: archivo.name
            });
        });

    } catch (error) {
        console.error("Error en el proceso de subida:", error);
        res.status(500).json({ mensaje: "Error interno en el servidor." });
    }
});


export default router;