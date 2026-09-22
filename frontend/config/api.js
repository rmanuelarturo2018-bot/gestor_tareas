// ============================================
// CLIENTE DE LA API REST DEL BACKEND
// ============================================
// Único punto de contacto entre el frontend y el backend.
// Todas las peticiones van por HTTP a la URL definida en
// API_BASE_URL (por defecto http://localhost:3000/api).

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3000/api";

/**
 * Función central de peticiones. Devuelve los datos parseados
 * o lanza un Error con el mensaje que envió la API.
 */
async function pedir(ruta, opciones = {}) {
  const respuesta = await fetch(`${API_BASE_URL}${ruta}`, {
    headers: { "Content-Type": "application/json" },
    ...opciones,
  });

  const texto = await respuesta.text();
  const datos = texto ? JSON.parse(texto) : null;

  if (!respuesta.ok) {
    const error = new Error(datos?.mensaje || `Error HTTP ${respuesta.status}`);
    error.estado = respuesta.status;
    error.datos = datos;
    throw error;
  }

  return datos;
}

// ---------------- Tareas ----------------

export const obtenerTareasIncompletas = () => pedir("/tareas/incompletas");

export const obtenerTareasCompletas = () => pedir("/tareas/completas");

export const obtenerTarea = (id) => pedir(`/tareas/${encodeURIComponent(id)}`);

export const crearTarea = (cuerpo) =>
  pedir("/tareas", { method: "POST", body: JSON.stringify(cuerpo) });

export const actualizarTarea = (id, cuerpo) =>
  pedir(`/tareas/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(cuerpo),
  });

export const completarTarea = (id) =>
  pedir(`/tareas/${encodeURIComponent(id)}/completar`, { method: "PATCH" });

export const eliminarTarea = (id) =>
  pedir(`/tareas/${encodeURIComponent(id)}`, { method: "DELETE" });

// ---------------- Categorías ----------------

export const listarCategorias = () => pedir("/categorias");
