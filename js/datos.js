// ===================== UTILIDADES Y DATOS COMPARTIDOS =====================

// Evita que el texto escrito por el usuario se interprete como HTML
function escaparHTML(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
}

// ---------- Fechas ----------
// Fecha de hoy como AAAA-MM-DD (hora local)
function hoyISO() {
    const h = new Date();
    return h.getFullYear() + "-" +
           String(h.getMonth() + 1).padStart(2, "0") + "-" +
           String(h.getDate()).padStart(2, "0");
}

// De AAAA-MM-DD a DD-MM-AAAA
function fechaDMY(fecha) {
    const partes = fecha.split("-");
    return partes[2] + "-" + partes[1] + "-" + partes[0];
}

// ---------- Vehículos (localStorage: tm_vehiculos) ----------
function obtenerVehiculos() {
    return JSON.parse(localStorage.getItem("tm_vehiculos")) || [];
}

function guardarVehiculos(vehiculos) {
    localStorage.setItem("tm_vehiculos", JSON.stringify(vehiculos));
}

function vehiculosDelCliente(correo) {
    return obtenerVehiculos().filter(function(v) {
        return v.correo === correo;
    });
}

// ---------- Citas (localStorage: tm_citas, la misma lista que ve el administrador) ----------
function obtenerCitasGuardadas() {
    return JSON.parse(localStorage.getItem("tm_citas")) || [];
}

function guardarListaCitas(citas) {
    localStorage.setItem("tm_citas", JSON.stringify(citas));
}

// Color de la etiqueta de cada estado (clases de Bootstrap)
const COLOR_ESTADO = {
    "Pendiente": "warning",
    "Confirmada": "success",
    "En proceso": "info",
    "Terminada": "secondary",
    "Cancelada": "danger"
};

// RF-05: no se permiten dos citas activas en el mismo horario
function hayConflictoCita(fecha, hora) {
    return obtenerCitasGuardadas().some(function(c) {
        return c.fecha === fecha && c.hora === hora &&
               c.estado !== "Cancelada" && c.estado !== "Terminada";
    });
}

// Horario del taller (el de la página Nosotros). Devuelve "" si es válido o el motivo si no
function validarHorario(fecha, hora) {
    const dia = new Date(fecha + "T00:00:00").getDay();   // 0 = domingo ... 6 = sábado

    if (dia === 0) {
        return "El taller no abre los domingos.";
    }

    const apertura = "10:00";
    const cierre = (dia === 6) ? "15:00" : "18:00";

    if (hora < apertura || hora >= cierre) {
        return "Ese día atendemos de " + apertura + " a " + cierre + ".";
    }
    return "";
}
