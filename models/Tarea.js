import mongoose from "mongoose";

// ============================================
// MODELO: TAREA
// ============================================

const tareaSchema = new mongoose.Schema({
  titulo: {
    type: String,
    required: [true, "El título de la tarea es obligatorio"],
    trim: true,
  },
  descripcion: {
    type: String,
    default: "",
  },
  categoria: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Categoria",
  },
  completado: {
    type: Boolean,
    default: false,
  },
  fecha_creacion: {
    type: Date,
    default: Date.now,
  },
  fecha_elimina: {
    type: Date,
    default: null,
  },
});

const Tarea = mongoose.model("Tarea", tareaSchema);

export default Tarea;
