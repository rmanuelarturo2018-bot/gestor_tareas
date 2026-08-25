import { Router } from "express";
import {
  crearCategoria,
  eliminarCategoria,
  listarCategorias,
  obtenerCategoria,
  actualizarCategoria,
} from "../controllers/categoriaController.js";

const router = Router();

// ============================================
// RUTAS: CATEGORÍAS
// ============================================

router.get("/", listarCategorias);
router.get("/:id", obtenerCategoria);
router.post("/", crearCategoria);
router.put("/:id", actualizarCategoria);
router.delete("/:id", eliminarCategoria);

export default router;
