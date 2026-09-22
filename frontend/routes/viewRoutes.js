import { Router } from "express";
import {
  listarIncompletasView,
  listarCompletasView,
  formNuevaTarea,
  crearTareaView,
  formEditarTarea,
  actualizarTareaView,
  completarTareaView,
  eliminarTareaView,
} from "../controllers/tareaViewController.js";

const router = Router();

// ============================================
// RUTAS: VISTAS (FRONTEND MVC)
// Coinciden con las rutas del backend:
//   GET    /                        -> Listar tareas incompletas
//   GET    /completas               -> Listar tareas completas
//   GET    /tareas/nueva            -> Formulario de creación
//   POST   /tareas                  -> Crear tarea
//   GET    /tareas/:id/editar       -> Formulario de edición
//   PUT    /tareas/:id              -> Actualizar tarea
//   PATCH  /tareas/:id/completar    -> Marcar como completada
//   DELETE /tareas/:id              -> Eliminar tarea
// ============================================

router.get("/", listarIncompletasView);
router.get("/completas", listarCompletasView);

router.get("/tareas/nueva", formNuevaTarea);
router.post("/tareas", crearTareaView);

router.get("/tareas/:id/editar", formEditarTarea);
router.put("/tareas/:id", actualizarTareaView);
router.patch("/tareas/:id/completar", completarTareaView);
router.delete("/tareas/:id", eliminarTareaView);

export default router;
