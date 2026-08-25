import Categoria from "../models/Categoria.js";

// ============================================
// CONTROLLER: CATEGORÍAS
// ============================================

export const listarCategorias = async (req, res) => {
  try {
    const categorias = await Categoria.find().sort({ nombre: 1 });
    res.json(categorias);
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al listar las categorías",
      error: error.message,
    });
  }
};

export const obtenerCategoria = async (req, res) => {
  try {
    const { id } = req.params;
    const categoria = await Categoria.findById(id);

    if (!categoria) {
      return res.status(404).json({ mensaje: "Categoría no encontrada" });
    }

    res.json(categoria);
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al buscar la categoría",
      error: error.message,
    });
  }
};

/**
 * POST /api/categorias
 * Crea una nueva categoría
 */
export const crearCategoria = async (req, res) => {
  try {
    const { nombre, descripcion } = req.body;

    const nombreNormalizado = typeof nombre === "string" ? nombre.trim() : "";

    if (!nombreNormalizado) {
      return res.status(400).json({ mensaje: "El nombre es obligatorio" });
    }

    const existe = await Categoria.findOne({ nombre: nombreNormalizado });
    if (existe) {
      return res
        .status(400)
        .json({ mensaje: "Ya existe una categoría con ese nombre" });
    }

    const categoria = await Categoria.create({
      nombre: nombreNormalizado,
      descripcion: descripcion || "",
    });
    res.status(201).json(categoria);
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al crear la categoría", error: error.message });
  }
};

export const actualizarCategoria = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion } = req.body;

    const categoria = await Categoria.findByIdAndUpdate(
      id,
      { nombre, descripcion },
      { new: true, runValidators: true }
    );

    if (!categoria) {
      return res.status(404).json({ mensaje: "Categoría no encontrada" });
    }

    res.json(categoria);
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al actualizar la categoría",
      error: error.message,
    });
  }
};

export const eliminarCategoria = async (req, res) => {
  try {
    const { id } = req.params;
    const categoria = await Categoria.findByIdAndDelete(id);

    if (!categoria) {
      return res.status(404).json({ mensaje: "Categoría no encontrada" });
    }

    res.json({ mensaje: "Categoría eliminada correctamente" });
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al eliminar la categoría",
      error: error.message,
    });
  }
};
