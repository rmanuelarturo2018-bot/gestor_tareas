import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import connectDB from "./config/db.js";
import tareaRoutes from "./routes/tareaRoutes.js";
import categoriaRoutes from "./routes/categoriaRoutes.js";

// ============================================
// SERVIDOR PRINCIPAL (BACKEND: API REST)
// ============================================

export const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middlewares ----------
app.use(express.json());
// Permite que el frontend (otra app en otro puerto) consuma esta API
app.use(cors());

// ---------- Rutas API ----------
app.use("/api/tareas", tareaRoutes);
app.use("/api/categorias", categoriaRoutes);

app.get("/", (req, res) => {
  res.json({ mensaje: "API de Gestión de Tareas funcionando ✅" });
});

const iniciarServidor = async () => {
  await connectDB();

  const escuchar = (puerto) => {
    const servidor = app.listen(puerto, () => {
      console.log(`🚀 Servidor (API) corriendo en http://localhost:${puerto}`);
    });

    servidor.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        const puertoAlternativo = Number(puerto) + 1;
        console.warn(
          `⚠️ Puerto ${puerto} ocupado. Intentando ${puertoAlternativo}...`
        );
        escuchar(puertoAlternativo);
        return;
      }

      throw error;
    });
  };

  escuchar(PORT);
};

const isMainModule =
  process.argv[1] &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isMainModule) {
  iniciarServidor();
}
