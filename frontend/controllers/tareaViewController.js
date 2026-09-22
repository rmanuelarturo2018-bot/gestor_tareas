import * as api from "../config/api.js";

// ============================================
// CONTROLLER: TAREAS (VISTAS / FRONTEND MVC)
// ============================================
// Consume la API REST del backend sin acceder directamente a MongoDB.
// Cada operación del backend tiene su equivalente en vistas:
//   listarIncompletasView -> GET  /
//   listarCompletasView   -> GET  /completas
//   formNuevaTarea        -> GET  /tareas/nueva
//   crearTareaView        -> POST /tareas
//   formEditarTarea       -> GET  /tareas/:id/editar
//   actualizarTareaView   -> PUT  /tareas/:id
//   completarTareaView    -> PATCH /tareas/:id/completar
//   eliminarTareaView     -> DELETE /tareas/:id

const esObjectIdValido = (id) =>
  typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);

/**
 * Valida los datos del formulario de tareas.
 * Devuelve los valores limpios y la lista de errores encontrados.
 */
const validarFormularioTarea = ({ titulo, descripcion, categoria }) => {
  const errores = [];

  const tituloLimpio = typeof titulo === "string" ? titulo.trim() : "";
  const descripcionLimpia =
    typeof descripcion === "string" ? descripcion.trim() : "";

  // Título obligatorio (misma regla que aplica la API/modelo)
  if (!tituloLimpio) {
    errores.push("El título de la tarea es obligatorio");
  } else if (tituloLimpio.length > 100) {
    errores.push("El título no puede superar los 100 caracteres");
  }

  if (descripcionLimpia.length > 500) {
    errores.push("La descripción no puede superar los 500 caracteres");
  }

  // La categoría es opcional, pero si viene debe ser un ObjectId válido
  let categoriaLimpia = "";
  if (categoria !== undefined && String(categoria).trim() !== "") {
    categoriaLimpia = String(categoria).trim();
    if (!esObjectIdValido(categoriaLimpia)) {
      errores.push("La categoría seleccionada no es válida");
    }
  }

  return { errores, tituloLimpio, descripcionLimpia, categoriaLimpia };
};

/**
 * Renderiza la página de error 500.
 */
const renderError = (res, mensaje, error) => {
  console.error(`❌ ${mensaje}:`, error?.message || error);
  res.status(500).render("error", {
    titulo: "Error del servidor",
    mensaje,
  });
};

/**
 * Redirige de vuelta a la página desde la que se hizo la petición.
 */
const redirigirAtras = (req, res, porDefecto = "/") => {
  try {
    const referer = req.get("Referrer");
    if (referer) {
      return res.redirect(new URL(referer).pathname);
    }
  } catch {
    // Si el referer no es válido, se usa la ruta por defecto
  }
  res.redirect(porDefecto);
};

/**
 * GET /
 * Lista todas las tareas incompletas (pendientes)
 */
export const listarIncompletasView = async (req, res) => {
  try {
    const tareas = await api.obtenerTareasIncompletas();

    res.render("tareas/incompletas", {
      titulo: "Tareas pendientes",
      tareas,
    });
  } catch (error) {
    renderError(res, "No se pudieron cargar las tareas pendientes", error);
  }
};

/**
 * GET /completas
 * Lista todas las tareas completas
 */
export const listarCompletasView = async (req, res) => {
  try {
    const tareas = await api.obtenerTareasCompletas();

    res.render("tareas/completas", {
      titulo: "Tareas completadas",
      tareas,
    });
  } catch (error) {
    renderError(res, "No se pudieron cargar las tareas completadas", error);
  }
};

/**
 * GET /tareas/nueva
 * Muestra el formulario para crear una tarea
 */
export const formNuevaTarea = async (req, res) => {
  try {
    const categorias = await api.listarCategorias();

    res.render("tareas/nueva", {
      titulo: "Nueva tarea",
      categorias,
      errores: [],
      valores: { titulo: "", descripcion: "", categoria: "" },
    });
  } catch (error) {
    renderError(res, "No se pudo cargar el formulario de creación", error);
  }
};

/**
 * POST /tareas
 * Crea una tarea (siempre inicia en estado 'incompleto')
 */
export const crearTareaView = async (req, res) => {
  const categorias = await api
    .listarCategorias()
    .catch(() => []);

  try {
    const { errores, tituloLimpio, descripcionLimpia, categoriaLimpia } =
      validarFormularioTarea(req.body);

    // Validación: si hay errores se vuelve a mostrar el formulario
    // conservando los datos que ya había escrito el usuario
    if (errores.length > 0) {
      return res.status(422).render("tareas/nueva", {
        titulo: "Nueva tarea",
        categorias,
        errores,
        valores: {
          titulo: tituloLimpio,
          descripcion: descripcionLimpia,
          categoria: categoriaLimpia,
        },
      });
    }

    await api.crearTarea({
      titulo: tituloLimpio,
      descripcion: descripcionLimpia,
      ...(categoriaLimpia ? { categoria: categoriaLimpia } : {}),
    });

    res.redirect("/");
  } catch (error) {
    renderError(res, "No se pudo crear la tarea", error);
  }
};

/**
 * GET /tareas/:id/editar
 * Muestra el formulario para editar una tarea existente
 */
export const formEditarTarea = async (req, res) => {
  try {
    const { id } = req.params;

    // Validación: el id debe tener formato de ObjectId
    if (!esObjectIdValido(id)) {
      return res.status(400).render("error", {
        titulo: "Solicitud inválida",
        mensaje: "El identificador de la tarea no es válido",
      });
    }

    const [tarea, categorias] = await Promise.all([
      api.obtenerTarea(id),
      api.listarCategorias(),
    ]);

    res.render("tareas/editar", {
      titulo: "Editar tarea",
      tarea,
      categorias,
      errores: [],
      valores: {
        titulo: tarea.titulo,
        descripcion: tarea.descripcion,
        categoria: tarea.categoria ? String(tarea.categoria._id) : "",
      },
    });
  } catch (error) {
    if (error.estado === 404) {
      return res.status(404).render("error", {
        titulo: "Tarea no encontrada",
        mensaje: "La tarea que intentas editar no existe o fue eliminada",
      });
    }
    renderError(res, "No se pudo cargar el formulario de edición", error);
  }
};

/**
 * PUT /tareas/:id
 * Actualiza los datos de una tarea existente
 */
export const actualizarTareaView = async (req, res) => {
  try {
    const { id } = req.params;

    // Validación: el id debe tener formato de ObjectId
    if (!esObjectIdValido(id)) {
      return res.status(400).render("error", {
        titulo: "Solicitud inválida",
        mensaje: "El identificador de la tarea no es válido",
      });
    }

    const { errores, tituloLimpio, descripcionLimpia, categoriaLimpia } =
      validarFormularioTarea(req.body);

    // La tarea debe existir para poder editarla
    const tarea = await api.obtenerTarea(id);
    const categorias = await api.listarCategorias();

    // Validación: si hay errores se vuelve a mostrar el formulario con los datos
    if (errores.length > 0) {
      return res.status(422).render("tareas/editar", {
        titulo: "Editar tarea",
        tarea,
        categorias,
        errores,
        valores: {
          titulo: tituloLimpio,
          descripcion: descripcionLimpia,
          categoria: categoriaLimpia,
        },
      });
    }

    await api.actualizarTarea(id, {
      titulo: tituloLimpio,
      descripcion: descripcionLimpia,
      ...(categoriaLimpia ? { categoria: categoriaLimpia } : {}),
    });

    res.redirect("/");
  } catch (error) {
    if (error.estado === 404) {
      return res.status(404).render("error", {
        titulo: "Tarea no encontrada",
        mensaje: "La tarea que intentas actualizar no existe o fue eliminada",
      });
    }
    renderError(res, "No se pudo actualizar la tarea", error);
  }
};

/**
 * PATCH /tareas/:id/completar
 * Marca una tarea como completada
 */
export const completarTareaView = async (req, res) => {
  try {
    const { id } = req.params;

    // Validación: el id debe tener formato de ObjectId
    if (!esObjectIdValido(id)) {
      return res.status(400).render("error", {
        titulo: "Solicitud inválida",
        mensaje: "El identificador de la tarea no es válido",
      });
    }

    await api.completarTarea(id);

    redirigirAtras(req, res);
  } catch (error) {
    if (error.estado === 404) {
      return res.status(404).render("error", {
        titulo: "Tarea no encontrada",
        mensaje:
          "La tarea que intentas completar no existe, fue eliminada o ya estaba completada",
      });
    }
    renderError(res, "No se pudo completar la tarea", error);
  }
};

/**
 * DELETE /tareas/:id
 * Elimina una tarea (borrado lógico en el backend)
 */
export const eliminarTareaView = async (req, res) => {
  try {
    const { id } = req.params;

    // Validación: el id debe tener formato de ObjectId
    if (!esObjectIdValido(id)) {
      return res.status(400).render("error", {
        titulo: "Solicitud inválida",
        mensaje: "El identificador de la tarea no es válido",
      });
    }

    await api.eliminarTarea(id);

    redirigirAtras(req, res);
  } catch (error) {
    if (error.estado === 404) {
      return res.status(404).render("error", {
        titulo: "Tarea no encontrada",
        mensaje: "La tarea que intentas eliminar no existe o ya fue eliminada",
      });
    }
    renderError(res, "No se pudo eliminar la tarea", error);
  }
};
