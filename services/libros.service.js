import fs from 'fs';


const rutaArchivo = './data/libros.json';

export const leerDatos = () => {
    const data = fs.readFileSync(rutaArchivo, 'utf-8');
    return JSON.parse(data);
};

export const guardarDatos = (datos) => {
    fs.writeFileSync(rutaArchivo, JSON.stringify(datos, null, 2));
};


export default {
    leerDatos,
    guardarDatos
};