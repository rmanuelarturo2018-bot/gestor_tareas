import mongoose from "mongoose";
import dns from "dns";

// ============================================
// CONFIGURACIÓN DE CONEXIÓN A MONGODB ATLAS
// ============================================

// Forzar DNS de Google para evitar problemas con el router local
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const MONGODB_URI = process.env.MONGODB_URI;

/**
 * Conecta a MongoDB Atlas usando Mongoose.
 * Si no hay URI configurada o la conexión falla, no mata el proceso
 * para permitir tests, importaciones y despliegues parciales.
 */
const connectDB = async () => {
  if (!MONGODB_URI) {
    console.warn(
      "⚠️ MONGODB_URI no configurada. Se omite la conexión a MongoDB."
    );
    return false;
  }

  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log("✅ MongoDB conectado exitosamente a Atlas");
    return true;
  } catch (error) {
    console.error("❌ Error al conectar con MongoDB:", error.message);
    return false;
  }
};

export default connectDB;
