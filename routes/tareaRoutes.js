import { Router } from "express";
import {
  crearTarea,
  actualizarTarea,
  completarTarea,
  eliminarTarea,
  listarIncompletas,
  listarCompletas,
  obtenerTarea,
  listarPorCategoria,
} from "../controllers/tareaController.js";

const router = Router();

// ============================================
// RUTAS: TAREAS
// ============================================

// GET /api/tareas/incompletas -> Listar tareas no completadas
router.get("/incompletas", listarIncompletas);

// GET /api/tareas/completas -> Listar tareas completadas
router.get("/completas", listarCompletas);

// GET /api/tareas/categoria/:categoriaId -> Filtrar por categoría
router.get("/categoria/:categoriaId", listarPorCategoria);

// GET /api/tareas/:id -> Obtener una tarea por su id
router.get("/:id", obtenerTarea);

// POST /api/tareas -> Crear una nueva tarea
router.post("/", crearTarea);

// PUT /api/tareas/:id -> Actualizar una tarea
router.put("/:id", actualizarTarea);

// PATCH /api/tareas/:id/completar -> Marcar como completada
router.patch("/:id/completar", completarTarea);

// DELETE /api/tareas/:id -> Eliminar (borrado lógico)
router.delete("/:id", eliminarTarea);

export default router;
