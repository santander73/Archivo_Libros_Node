export const validarCamposLibro = (req, res, next) => {
    const { titulo, autor } = req.body;

    // Si la petición es un POST o PUT y le faltan campos obligatorios
    if (!titulo || !autor) {
        return res.status(400).json({ mensaje: "El título y el autor son obligatorios." });
    }

    next();
};