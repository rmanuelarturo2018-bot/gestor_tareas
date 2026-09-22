import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import methodOverride from "method-override";
import viewRoutes from "./routes/viewRoutes.js";

// ============================================
// SERVIDOR PRINCIPAL (FRONTEND MVC)
// Sirve las vistas EJS y consume la API REST
// del backend a traves de HTTP (fetch)
// ============================================

export const app = express();
const PORT = process.env.PORT || 4000;
// __dirname no existe en módulos ES; se calcula a partir de la URL del archivo
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ---------- Middlewares ----------
// Permite leer formularios HTML (los envían como application/x-www-form-urlencoded)
app.use(express.urlencoded({ extended: true }));
// Sirve los archivos estáticos (CSS) de la carpeta public
app.use(express.static(path.join(__dirname, "public")));
// Permite simular PUT/PATCH/DELETE desde formularios HTML (que solo envían GET/POST).
// Se lee el campo oculto _method del body (express.urlencoded ya lo parseó antes).
app.use(
  methodOverride(function (req) {
    if (req.body && typeof req.body === "object" && "_method" in req.body) {
      const method = req.body._method;
      delete req.body._method;
      return method;
    }
  })
);

// ---------- Configuración del motor de vistas (EJS) ----------
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ---------- Rutas de vistas ----------
// Coinciden con lo solicitado para el backend, pero renderizando páginas:
//   GET    /                        -> lista tareas incompletas (pendientes)
//   GET    /completas               -> lista tareas completas
//   GET    /tareas/nueva            -> formulario para crear una tarea
//   GET    /tareas/:id/editar       -> formulario para editar una tarea
//   POST   /tareas                  -> crea la tarea (vía API)
//   PUT    /tareas/:id              -> actualiza la tarea (vía API)
//   PATCH  /tareas/:id/completar    -> marca la tarea como completada (vía API)
//   DELETE /tareas/:id              -> elimina la tarea (vía API)
app.use("/", viewRoutes);

const iniciarServidor = () => {
  const escuchar = (puerto) => {
    const servidor = app.listen(puerto, () => {
      console.log(`🖥️  Frontend corriendo en http://localhost:${puerto}`);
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
