export async function connectDB() {
  if (!MONGO_URI) {
    throw new Error("MONGO_URI no esta definida");
  }

  if (cached.conn) {
    console.log("🟡 Usando conexión cacheada");
    return cached.conn;
  }

  if (!cached.promise) {
    console.log("🟢 Conectando a MongoDB...");
    
    cached.promise = mongoose.connect(MONGO_URI)
      .then((mongooseInstance) => {
        console.log("✅ DB conectada");
        return mongooseInstance;
      })
      .catch((error) => {
        console.error("❌ Error al conectar:", error.message);
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}