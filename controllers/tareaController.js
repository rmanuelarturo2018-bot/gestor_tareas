import mongoose from "mongoose";
import Tarea from "../models/Tarea.js";

// ============================================
// CONTROLLER: TAREAS
// ============================================

/**
 * POST /api/tareas
 * Crea una nueva tarea
 */
export const crearTarea = async (req, res) => {
  try {
    const { titulo, descripcion, categoria } = req.body;

    const tarea = await Tarea.create({
      titulo,
      descripcion,
      categoria,
      completado: false,
      fecha_elimina: null,
    });

    res.status(201).json(tarea);
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al crear la tarea", error: error.message });
  }
};

/**
 * PUT /api/tareas/:id
 * Actualiza los campos de una tarea existente
 */
export const actualizarTarea = async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, descripcion, categoria } = req.body;

    const tarea = await Tarea.findByIdAndUpdate(
      id,
      { titulo, descripcion, categoria },
      { new: true, runValidators: true }
    );

    if (!tarea) {
      return res.status(404).json({ mensaje: "Tarea no encontrada" });
    }

    res.json(tarea);
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al actualizar la tarea", error: error.message });
  }
};

/**
 * PATCH /api/tareas/:id/completar
 * Marca una tarea como completada
 */
export const completarTarea = async (req, res) => {
  try {
    const { id } = req.params;

    const tarea = await Tarea.findByIdAndUpdate(
      id,
      { completado: true },
      { new: true }
    );

    if (!tarea) {
      return res.status(404).json({ mensaje: "Tarea no encontrada" });
    }

    res.json({ mensaje: "Tarea marcada como completada", tarea });
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al completar la tarea", error: error.message });
  }
};

/**
 * DELETE /api/tareas/:id
 * Borrado lógico: asigna la fecha actual a fecha_elimina
 */
export const eliminarTarea = async (req, res) => {
  try {
    const { id } = req.params;

    const tarea = await Tarea.findByIdAndUpdate(
      id,
      { fecha_elimina: new Date() },
      { new: true }
    );

    if (!tarea) {
      return res.status(404).json({ mensaje: "Tarea no encontrada" });
    }

    res.json({ mensaje: "Tarea eliminada (borrado lógico)", tarea });
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al eliminar la tarea", error: error.message });
  }
};

/**
 * GET /api/tareas/incompletas
 * Lista tareas donde completado=false y fecha_elimina=null
 */
export const listarIncompletas = async (req, res) => {
  try {
    const tareas = await Tarea.find({
      completado: false,
      fecha_elimina: null,
    }).populate("categoria");

    res.json(tareas);
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al listar tareas incompletas",
      error: error.message,
    });
  }
};

/**
 * GET /api/tareas/completas
 * Lista tareas donde completado=true y fecha_elimina=null
 */
export const listarCompletas = async (req, res) => {
  try {
    const tareas = await Tarea.find({
      completado: true,
      fecha_elimina: null,
    }).populate("categoria");

    res.json(tareas);
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al listar tareas completas",
      error: error.message,
    });
  }
};

/**
 * GET /api/tareas/:id
 * Obtiene una tarea por su id (no eliminada)
 */
export const obtenerTarea = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ mensaje: "El identificador de la tarea no es válido" });
    }

    const tarea = await Tarea.findOne({ _id: id, fecha_elimina: null }).populate(
      "categoria"
    );

    if (!tarea) {
      return res.status(404).json({ mensaje: "Tarea no encontrada" });
    }

    res.json(tarea);
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al buscar la tarea", error: error.message });
  }
};

/**
 * GET /api/tareas/categoria/:categoriaId
 * Filtra tareas por ID de categoría
 */
export const listarPorCategoria = async (req, res) => {
  try {
    const { categoriaId } = req.params;

    const tareas = await Tarea.find({
      categoria: categoriaId,
      fecha_elimina: null,
    }).populate("categoria");

    res.json(tareas);
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al listar tareas por categoría",
      error: error.message,
    });
  }
};
