// =========================================================================
// PortalHallazgos - Lógica Front-end conectada a API Express (fetch)
// =========================================================================

let modoSeguridadActivo = false;
let objetosPerdidos = [];

const ICONOS_CATEGORIA = {
  "Electrónica": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='%230d3b66' stroke-width='2'><rect x='5' y='2' width='14' height='20' rx='2'/><line x1='12' y1='18' x2='12.01' y2='18'/></svg>",
  "Ropa y Accesorios": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='%230d3b66' stroke-width='2'><path d='M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z'/></svg>",
  "Útiles y Libros": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='%230d3b66' stroke-width='2'><path d='M4 19.5A2.5 2.5 0 0 1 6.5 17H20'/><path d='M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z'/></svg>",
  "Otros": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='%230d3b66' stroke-width='2'><path d='M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z'/></svg>"
};

// Referencias al DOM
const listaObjetosEl = document.getElementById("lista-objetos");
const contadorResultadosEl = document.getElementById("contador-resultados");
const filtroBusquedaEl = document.getElementById("filtro-busqueda");
const filtroSedeEl = document.getElementById("filtro-sede");
const filtroCategoriaEl = document.getElementById("filtro-categoria");
const btnLimpiarEl = document.getElementById("btn-limpiar");

const btnModoSeguridadEl = document.getElementById("btn-modo-seguridad");
const indicadorRolEl = document.getElementById("indicador-rol");
const panelSeguridadEl = document.getElementById("panel-seguridad");

const formObjetoEl = document.getElementById("form-objeto");
const mensajeFormularioEl = document.getElementById("mensaje-formulario");
const modalReclamoCuerpoEl = document.getElementById("modalReclamoCuerpo");
const modalReclamo = new bootstrap.Modal(document.getElementById("modalReclamo"));

const REGEX_CORREO_INSTITUCIONAL = /^[a-zA-Z0-9._%+-]+@campus\.edu\.pe$/i;

// Sanitización anti-XSS: convierte caracteres HTML peligrosos en texto seguro
function escaparHTML(texto) {
  const div = document.createElement("div");
  div.textContent = String(texto ?? "");
  return div.innerHTML;
}

// 1. Cargar objetos desde el servidor (GET /api/objetos)
async function cargarObjetosDesdeAPI() {
  try {
    const respuesta = await fetch("/api/objetos");
    if (!respuesta.ok) throw new Error("No se pudo obtener el catálogo.");
    objetosPerdidos = await respuesta.json();
    aplicarFiltros();
  } catch (error) {
    listaObjetosEl.innerHTML = `
      <div class="alert alert-danger mb-0" style="grid-column: 1 / -1;">
        Error al conectar con el servidor. Verifica que Node.js esté corriendo.
      </div>
    `;
  }
}

// 2. Alternar entre Vista Estudiante y Modo Personal de Seguridad
function actualizarVistaPorRol() {
  panelSeguridadEl.classList.toggle("d-none", !modoSeguridadActivo);
  btnModoSeguridadEl.setAttribute("aria-pressed", String(modoSeguridadActivo));

  if (modoSeguridadActivo) {
    btnModoSeguridadEl.textContent = "Modo Seguridad: ON";
    btnModoSeguridadEl.classList.replace("btn-warning", "btn-success");
    indicadorRolEl.textContent = "Vista actual: Personal de Seguridad";
    indicadorRolEl.className = "badge bg-warning text-dark py-2 px-3";
    panelSeguridadEl.scrollIntoView({ behavior: "smooth" });
  } else {
    btnModoSeguridadEl.textContent = "Modo Seguridad: OFF";
    btnModoSeguridadEl.classList.replace("btn-success", "btn-warning");
    indicadorRolEl.textContent = "Vista actual: Estudiante";
    indicadorRolEl.className = "badge bg-secondary py-2 px-3";
  }

  aplicarFiltros();
}

// 3. Renderizado dinámico del catálogo en el DOM
function renderizarCatalogo(lista) {
  listaObjetosEl.innerHTML = "";
  contadorResultadosEl.textContent = `Mostrando ${lista.length} objeto${lista.length === 1 ? "" : "s"}`;

  if (lista.length === 0) {
    listaObjetosEl.innerHTML = `
      <div class="alert alert-secondary mb-0" style="grid-column: 1 / -1;">
        No se encontraron objetos con los filtros seleccionados. Prueba limpiando la búsqueda.
      </div>
    `;
    return;
  }

  lista.forEach((item) => {
    const icono = ICONOS_CATEGORIA[item.categoria] || ICONOS_CATEGORIA["Otros"];
    const estaEntregado = item.estado === "Entregado";
    const badgeClase = estaEntregado
      ? "bg-secondary-subtle text-secondary border border-secondary-subtle"
      : "bg-success-subtle text-success border border-success-subtle";

    const codigoSeguro = escaparHTML(item.codigo);
    const categoriaSegura = escaparHTML(item.categoria);
    const tituloSeguro = escaparHTML(item.titulo);
    const sedeSegura = escaparHTML(item.sede);
    const lugarSeguro = escaparHTML(item.lugar);
    const fechaSegura = escaparHTML(item.fecha);
    const custodiaSegura = escaparHTML(item.puntoCustodia);
    const estadoSeguro = escaparHTML(item.estado);

    let botonAccionHTML = "";
    if (estaEntregado) {
      botonAccionHTML = `
        <button type="button" class="btn btn-sm btn-secondary w-100" disabled>
          Objeto ya entregado a su dueño
        </button>
      `;
    } else if (modoSeguridadActivo) {
      botonAccionHTML = `
        <button type="button" class="btn btn-sm btn-success w-100 btn-entregar" data-codigo="${codigoSeguro}">
          Marcar como Entregado
        </button>
      `;
    } else {
      botonAccionHTML = `
        <button type="button" class="btn btn-sm btn-outline-ists w-100 btn-reclamar" data-codigo="${codigoSeguro}">
          ¿Es tuyo? Ver pasos para reclamar
        </button>
      `;
    }

    const card = document.createElement("article");
    card.className = "objeto-card";

    card.innerHTML = `
      <div>
        <div class="objeto-header">
          <div class="objeto-icono">
            <img src="${icono}" alt="Ícono de categoría ${categoriaSegura}" width="22" height="22">
          </div>
          <span class="badge ${badgeClase}">
            ${estadoSeguro}
          </span>
        </div>

        <span class="small fw-semibold text-ists">${codigoSeguro} · ${categoriaSegura}</span>
        <h3 class="h6 fw-bold mt-1 mb-0">${tituloSeguro}</h3>

        <ul class="objeto-meta">
          <li><strong>Sede:</strong> ${sedeSegura}</li>
          <li><strong>Hallado en:</strong> ${lugarSeguro}</li>
          <li><strong>Fecha:</strong> ${fechaSegura}</li>
          <li><strong>Custodia:</strong> ${custodiaSegura}</li>
        </ul>
      </div>

      ${botonAccionHTML}
    `;

    listaObjetosEl.appendChild(card);
  });
}

// 4. Filtrado combinado (búsqueda + sede + categoría)
function aplicarFiltros() {
  const texto = filtroBusquedaEl.value.trim().toLowerCase();
  const sede = filtroSedeEl.value;
  const categoria = filtroCategoriaEl.value;

  const filtrados = objetosPerdidos.filter((item) => {
    const coincideTexto =
      item.titulo.toLowerCase().includes(texto) ||
      item.lugar.toLowerCase().includes(texto) ||
      item.codigo.toLowerCase().includes(texto);

    const coincideSede = sede === "todas" || item.sede === sede;
    const coincideCategoria = categoria === "todas" || item.categoria === categoria;

    return coincideTexto && coincideSede && coincideCategoria;
  });

  renderizarCatalogo(filtrados);
}

// 5. Modal con instrucciones de reclamo presencial (Vista Estudiante)
function abrirModalReclamo(codigo) {
  const objeto = objetosPerdidos.find((item) => item.codigo === codigo);
  if (!objeto) return;

  const tituloSeguro = escaparHTML(objeto.titulo);
  const codigoSeguro = escaparHTML(objeto.codigo);
  const custodiaSegura = escaparHTML(objeto.puntoCustodia);
  const sedeSegura = escaparHTML(objeto.sede);
  const fechaSegura = escaparHTML(objeto.fecha);

  modalReclamoCuerpoEl.innerHTML = `
    <p class="mb-2">Para recuperar el objeto <strong>${tituloSeguro}</strong> (código <code>${codigoSeguro}</code>), sigue estos pasos:</p>
    <ol class="small mb-3">
      <li>Acércate presencialmente a: <strong>${custodiaSegura}</strong> (${sedeSegura}).</li>
      <li>Indica el código de referencia <strong>${codigoSeguro}</strong> y presenta tu carné estudiantil.</li>
      <li>El personal de Seguridad verificará contigo un detalle físico del objeto (color exacto, marca o contenido) antes de entregártelo.</li>
    </ol>
    <div class="alert alert-warning small mb-0">
      Recuerda que el plazo máximo de custodia es de 15 días calendario desde la fecha de hallazgo (${fechaSegura}).
    </div>
  `;

  modalReclamo.show();
}

// 6. Marcar objeto como entregado en el servidor (PATCH /api/objetos/:codigo/entregar)
async function marcarComoEntregado(codigo) {
  try {
    const respuesta = await fetch(`/api/objetos/${encodeURIComponent(codigo)}/entregar`, {
      method: "PATCH"
    });
    if (!respuesta.ok) throw new Error("No se pudo actualizar el estado.");
    await cargarObjetosDesdeAPI();
  } catch (error) {
    alert("Error al marcar como entregado en el servidor.");
  }
}

// 7. Validación de formulario y envío al servidor (POST /api/objetos)
function marcarCampo(input, esValido) {
  input.classList.toggle("is-valid", esValido);
  input.classList.toggle("is-invalid", !esValido);
}

function mostrarMensajeFormulario(tipo, texto) {
  mensajeFormularioEl.className = `alert alert-${tipo}`;
  mensajeFormularioEl.textContent = texto;
}

formObjetoEl.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const tituloInput = document.getElementById("titulo");
  const categoriaInput = document.getElementById("categoria");
  const sedeInput = document.getElementById("sede");
  const lugarInput = document.getElementById("lugar");
  const correoInput = document.getElementById("correo");
  const consentimientoInput = document.getElementById("consentimiento");

  const tituloLimpio = tituloInput.value.trim();
  const lugarLimpio = lugarInput.value.trim();

  const tituloValido = tituloLimpio.length >= 5 && tituloLimpio.length <= 60;
  const categoriaValida = categoriaInput.value !== "";
  const sedeValida = sedeInput.value !== "";
  const lugarValido = lugarLimpio.length >= 4 && lugarLimpio.length <= 60;
  const correoValido = REGEX_CORREO_INSTITUCIONAL.test(correoInput.value.trim());
  const consentimientoValido = consentimientoInput.checked;

  marcarCampo(tituloInput, tituloValido);
  marcarCampo(categoriaInput, categoriaValida);
  marcarCampo(sedeInput, sedeValida);
  marcarCampo(lugarInput, lugarValido);
  marcarCampo(correoInput, correoValido);
  marcarCampo(consentimientoInput, consentimientoValido);

  if (
    !tituloValido ||
    !categoriaValida ||
    !sedeValida ||
    !lugarValido ||
    !correoValido ||
    !consentimientoValido
  ) {
    mostrarMensajeFormulario(
      "danger",
      "Revisa los campos marcados en rojo. El correo del encargado debe terminar en @campus.edu.pe."
    );
    return;
  }

  try {
    const respuesta = await fetch("/api/objetos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        titulo: tituloLimpio,
        categoria: categoriaInput.value,
        sede: sedeInput.value,
        lugar: lugarLimpio,
        correo: correoInput.value.trim(),
        consentimiento: consentimientoInput.checked
      })
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      mostrarMensajeFormulario("danger", datos.error || "Error al registrar el objeto.");
      return;
    }

    await cargarObjetosDesdeAPI();

    formObjetoEl.reset();
    formObjetoEl.querySelectorAll(".is-valid, .is-invalid").forEach((el) => {
      el.classList.remove("is-valid", "is-invalid");
    });

    mostrarMensajeFormulario(
      "success",
      `¡Objeto ${datos.codigo} publicado en el servidor! El correo institucional fue validado y descartado por minimización de datos.`
    );
  } catch (error) {
    mostrarMensajeFormulario("danger", "Error de conexión con el servidor Express.");
  }
});

// 8. Eventos de interacción
btnModoSeguridadEl.addEventListener("click", () => {
  modoSeguridadActivo = !modoSeguridadActivo;
  actualizarVistaPorRol();
});

filtroBusquedaEl.addEventListener("input", aplicarFiltros);
filtroSedeEl.addEventListener("change", aplicarFiltros);
filtroCategoriaEl.addEventListener("change", aplicarFiltros);

btnLimpiarEl.addEventListener("click", () => {
  filtroBusquedaEl.value = "";
  filtroSedeEl.value = "todas";
  filtroCategoriaEl.value = "todas";
  aplicarFiltros();
});

listaObjetosEl.addEventListener("click", (evento) => {
  const btnReclamar = evento.target.closest(".btn-reclamar");
  if (btnReclamar) {
    abrirModalReclamo(btnReclamar.dataset.codigo);
    return;
  }

  const btnEntregar = evento.target.closest(".btn-entregar");
  if (btnEntregar) {
    marcarComoEntregado(btnEntregar.dataset.codigo);
  }
});

// Carga inicial desde la API
cargarObjetosDesdeAPI();