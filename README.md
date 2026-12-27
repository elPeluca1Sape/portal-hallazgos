# PortalHallazgos — Gestión de Objetos Perdidos en Campus Educativos

Solución web adaptable (front-end responsivo + back-end RESTful) para centralizar el registro y la consulta de objetos perdidos custodiados por el Módulo de Seguridad, aplicando **Privacidad por Diseño** conforme a la **Ley N.° 29733**.

## Tecnologías utilizadas
- **Front-end:** HTML5 semántico, CSS3 (Flexbox, Grid, Media Queries), Bootstrap 5.3 y JavaScript (Vanilla ES6+ con `fetch`).
- **Back-end:** Node.js y Express.js (datos en memoria, sin base de datos).

## Estructura del proyecto
```text
proyecto-integrador/
├── docs/                  # Documentación final en PDF ([1.1], [1.2], [1.3])
├── frontend/              # Interfaz estática servida por Express
│   ├── index.html
│   ├── css/styles.css
│   └── js/app.js
├── backend/               # Servidor Node.js + Express.js
│   ├── server.js
│   ├── routes/api.js
│   └── package.json
├── [1.6]_reflexion_curricular.pdf
└── README.md
```

## Instalación y ejecución local
1. Asegúrate de tener instalado **Node.js** (v18 o superior).
2. Abre una terminal en la raíz del proyecto, entra a la carpeta `backend/` e instala las dependencias:
   ```bash
   cd backend
   npm install
   ```
3. Inicia el servidor local:
   ```bash
   node server.js
   ```
4. Abre tu navegador en **`http://localhost:3000`**.

> **Nota:** Los objetos se guardan en memoria (un arreglo en `backend/routes/api.js`). Al detener el servidor con `Ctrl + C` y volver a iniciarlo, la lista vuelve a los 5 objetos ficticios iniciales. Todos los datos del proyecto son ficticios.

## Privacidad por diseño (Ley N.° 29733)
- Solo se usan datos ficticios y no se solicitan DNI, teléfonos ni fotografías.
- El correo institucional (`@campus.edu.pe`) se valida en el formulario y en el servidor para confirmar el dominio, pero no se almacena ni se publica (minimización de datos).
- Las entradas de texto se validan en front-end y back-end, y se escapan antes de renderizar en el DOM para prevenir inyección HTML/XSS.

## Documentación de la API RESTful

### 1. Listar objetos en custodia (`GET /api/objetos`)
Devuelve todos los objetos registrados en memoria.
- **Respuesta exitosa (`200 OK`):**
```json
[
  {
    "codigo": "OBJ-001",
    "titulo": "Cargador portátil tipo C",
    "categoria": "Electrónica",
    "sede": "Sede Sur",
    "lugar": "Pabellón B - Aula 204",
    "fecha": "2026-11-16",
    "puntoCustodia": "Módulo de Seguridad - Puerta Principal",
    "estado": "En custodia"
  }
]
```

### 2. Registrar un objeto recibido (`POST /api/objetos`)
Valida longitudes, categoría, sede, correo `@campus.edu.pe` y consentimiento. Por minimización de datos, el correo institucional se descarta tras la validación y no se expone en el catálogo público.
- **Cuerpo de la petición (JSON):**
```json
{
  "titulo": "Termo metálico",
  "categoria": "Otros",
  "sede": "Sede Sur",
  "lugar": "Biblioteca - Piso 1",
  "correo": "seguridad.sur@campus.edu.pe",
  "consentimiento": true
}
```
- **Respuesta exitosa (`201 Created`):** Devuelve el nuevo objeto creado con código autogenerado.
- **Error de validación (`400 Bad Request`):**
```json
{
  "error": "El correo debe pertenecer al dominio @campus.edu.pe."
}
```

### 3. Marcar objeto como entregado (`PATCH /api/objetos/:codigo/entregar`)
Actualiza el estado de un objeto en memoria a `"Entregado"`.
- **Respuesta exitosa (`200 OK`):** Devuelve el objeto actualizado.
- **Objeto no encontrado (`404 Not Found`):**
```json
{
  "error": "No se encontró el objeto con código OBJ-999."
}
```

### 4. Ruta inexistente (`404 Not Found`)
Cualquier ruta no definida en el servidor devuelve:
```json
{
  "error": "Ruta no encontrada",
  "ruta": "/api/ruta-invalida"
}
```