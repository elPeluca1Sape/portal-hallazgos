const express = require("express");
const router = express.Router();

const REGEX_CORREO_INSTITUCIONAL = /^[a-zA-Z0-9._%+-]+@campus\.edu\.pe$/i;
const CATEGORIAS_VALIDAS = ["Electrónica", "Ropa y Accesorios", "Útiles y Libros", "Otros"];
const SEDES_VALIDAS = ["Sede Sur", "Sede Norte", "Sede Centro"];

// Datos ficticios en memoria (sin base de datos, según lineamientos)
const objetosPerdidos = [
  {
    codigo: "OBJ-001",
    titulo: "Cargador portátil tipo C",
    categoria: "Electrónica",
    sede: "Sede Sur",
    lugar: "Pabellón B - Aula 204",
    fecha: "2026-11-16",
    puntoCustodia: "Módulo de Seguridad - Puerta Principal",
    estado: "En custodia"
  },
  {
    codigo: "OBJ-002",
    titulo: "Casaca impermeable",
    categoria: "Ropa y Accesorios",
    sede: "Sede Norte",
    lugar: "Biblioteca - Piso 2",
    fecha: "2026-11-17",
    puntoCustodia: "Atención al Estudiante",
    estado: "En custodia"
  },
  {
    codigo: "OBJ-003",
    titulo: "Cuaderno de apuntes empastado",
    categoria: "Útiles y Libros",
    sede: "Sede Sur",
    lugar: "Laboratorio de Cómputo 3",
    fecha: "2026-11-17",
    puntoCustodia: "Módulo de Seguridad - Puerta Principal",
    estado: "En custodia"
  },
  {
    codigo: "OBJ-004",
    titulo: "Audífonos inalámbricos en estuche",
    categoria: "Electrónica",
    sede: "Sede Centro",
    lugar: "Cafetería - Zona de mesas",
    fecha: "2026-11-18",
    puntoCustodia: "Módulo de Seguridad - Recepción",
    estado: "En custodia"
  },
  {
    codigo: "OBJ-005",
    titulo: "Termo térmico de acero",
    categoria: "Otros",
    sede: "Sede Norte",
    lugar: "Pabellón A - Patios",
    fecha: "2026-11-18",
    puntoCustodia: "Atención al Estudiante",
    estado: "En custodia"
  }
];

function obtenerFechaLocal() {
  const ahora = new Date();
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");
  const dia = String(ahora.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

// GET /api/objetos -> Devuelve todos los objetos en JSON (HTTP 200)
router.get("/objetos", (req, res) => {
  res.status(200).json(objetosPerdidos);
});

// POST /api/objetos -> Valida y registra un nuevo objeto (HTTP 201 o 400)
router.post("/objetos", (req, res) => {
  const { titulo, categoria, sede, lugar, correo, consentimiento } = req.body;

  if (!titulo || typeof titulo !== "string" || titulo.trim().length < 5 || titulo.trim().length > 60) {
    return res.status(400).json({ error: "La descripción debe tener entre 5 y 60 caracteres." });
  }
  if (!CATEGORIAS_VALIDAS.includes(categoria)) {
    return res.status(400).json({ error: "La categoría seleccionada no es válida." });
  }
  if (!SEDES_VALIDAS.includes(sede)) {
    return res.status(400).json({ error: "La sede seleccionada no es válida." });
  }
  if (!lugar || typeof lugar !== "string" || lugar.trim().length < 4 || lugar.trim().length > 60) {
    return res.status(400).json({ error: "El lugar de hallazgo debe tener entre 4 y 60 caracteres." });
  }
  if (!correo || typeof correo !== "string" || !REGEX_CORREO_INSTITUCIONAL.test(correo.trim())) {
    return res.status(400).json({ error: "El correo debe pertenecer al dominio @campus.edu.pe." });
  }
  if (consentimiento !== true) {
    return res.status(400).json({ error: "Debes aceptar el aviso de privacidad (Ley N.° 29733)." });
  }

  // Privacidad por diseño (minimización): el correo se valida pero NO se almacena ni se expone
  const nuevoNumero = String(objetosPerdidos.length + 1).padStart(3, "0");
  const nuevoObjeto = {
    codigo: `OBJ-${nuevoNumero}`,
    titulo: titulo.trim(),
    categoria,
    sede,
    lugar: lugar.trim(),
    fecha: obtenerFechaLocal(),
    puntoCustodia: `Módulo de Seguridad - ${sede}`,
    estado: "En custodia"
  };

  objetosPerdidos.unshift(nuevoObjeto);
  res.status(201).json(nuevoObjeto);
});

// PATCH /api/objetos/:codigo/entregar -> Marca un objeto como Entregado (HTTP 200 o 404)
router.patch("/objetos/:codigo/entregar", (req, res) => {
  const { codigo } = req.params;
  const objeto = objetosPerdidos.find((item) => item.codigo === codigo);

  if (!objeto) {
    return res.status(404).json({ error: `No se encontró el objeto con código ${codigo}.` });
  }

  objeto.estado = "Entregado";
  res.status(200).json(objeto);
});

module.exports = router;