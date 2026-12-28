import express from "express";
import cors from "cors";
import compression from "compression";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./routes/auth.js";
import equiposRoutes from "./routes/equipos.js";
import contactosRoutes from "./routes/contactos.js";
import direccionesRoutes from "./routes/direcciones.js";
import clientesRoutes from "./routes/clientes.js";
import ordenesRoutes from "./routes/ordenes.js";
import cotizacionesRoutes from "./routes/cotizaciones.js";
import ordenesCompraRoutes from "./routes/ordenesCompra.js";
import informesRoutes from "./routes/informes.js";
import adjuntosRoutes from "./routes/adjuntos.js";
import apuntesRoutes from "./routes/apuntes.js";
import respaldoRoutes from "./routes/respaldo.js";
import indicadoresRoutes from "./routes/indicadores.js";

dotenv.config();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: { msg: "Demasiadas solicitudes, intenta más tarde" }
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { msg: "Demasiados intentos de login, intenta en 15 minutos" }
});

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174', 
  'http://localhost:3000',
  'https://hls-soluciones.vercel.app'
];

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
  exposedHeaders: ['Content-Disposition']   // el navegador lee el nombre del archivo del respaldo (routes/respaldo.js)
}));
app.use(compression());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));
app.use(limiter);

const frontendPath = path.join(__dirname, "../frontend/dist");
app.use(express.static(frontendPath));

app.use("/api/auth/login", loginLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/equipos", equiposRoutes);
app.use("/api/contactos", contactosRoutes);
app.use("/api/direcciones", direccionesRoutes);
app.use("/api/clientes", clientesRoutes);
app.use("/api/ordenes", ordenesRoutes);
app.use("/api/cotizaciones", cotizacionesRoutes);
app.use("/api/ordenes-compra", ordenesCompraRoutes);
app.use("/api/informes", informesRoutes);
app.use("/api/adjuntos", adjuntosRoutes);
app.use("/api/apuntes", apuntesRoutes);
app.use("/api/respaldo", respaldoRoutes);
app.use("/api/indicadores", indicadoresRoutes);

// En la nube el frontend está en Vercel: si no hay carpeta dist, responde 404 en vez de un error en el log
app.get("*", (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"), (err) => {
    if (err && !res.headersSent) res.status(404).json({ msg: "No encontrado" });
  });
});

app.listen(5001, () => {
  console.log("Servidor ejecutándose en puerto 5001");
});