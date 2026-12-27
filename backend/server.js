const express = require("express");
const path = require("path");
const apiRoutes = require("./routes/api");

const app = express();
const PORT = 3000;

// 1. Middleware para leer datos JSON en req.body
app.use(express.json());

// 2. Servir el front-end (index.html, css y js) como archivos estáticos
app.use(express.static(path.join(__dirname, "../frontend")));

// 3. Conectar las rutas de la API bajo el prefijo /api
app.use("/api", apiRoutes);

// 4. Manejo de rutas no encontradas (HTTP 404)
app.use((req, res) => {
  res.status(404).json({
    error: "Ruta no encontrada",
    ruta: req.originalUrl
  });
});

// 5. Iniciar el servidor local
app.listen(PORT, () => {
  console.log(`Servidor PortalHallazgos corriendo en http://localhost:${PORT}`);
});