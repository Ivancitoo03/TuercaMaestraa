const sesion = obtenerSesion();

// ---------- MOSTRAR las citas del cliente ----------
function mostrarCitasCliente() {
    const tabla = document.getElementById("listaCitasCliente");

    // Solo las citas de este cliente, ordenadas por fecha y hora
    const mias = obtenerCitasGuardadas()
        .filter(function(c) { return c.correo === sesion.correo; })
        .sort(function(a, b) { return (a.fecha + a.hora).localeCompare(b.fecha + b.hora); });

    if (mias.length === 0) {
        tabla.innerHTML = '<tr><td colspan="6" class="text-center">Aún no tienes citas.</td></tr>';
        return;
    }

    let datos = "";
    mias.forEach(function(c) {
        const puedeCancelar = (c.estado === "Pendiente" || c.estado === "Confirmada");
        datos += `
        <tr>
            <td>${escaparHTML(c.auto)}</td>
            <td>${fechaDMY(c.fecha)}</td>
            <td>${c.hora}</td>
            <td>${escaparHTML(c.servicio)}</td>
            <td><span class="badge text-bg-${COLOR_ESTADO[c.estado] || "secondary"}">${c.estado}</span></td>
            <td>${puedeCancelar ? `<button type="button" class="btn btn-sm btn-outline-danger" onclick="cancelarCita(${c.id})">Cancelar</button>` : ""}</td>
        </tr>`;
    });
    tabla.innerHTML = datos;
}

// ---------- CANCELAR una cita (cambia su propiedad estado) ----------
function cancelarCita(id) {
    if (!confirm("¿Cancelar esta cita?")) {
        return;
    }
    const citas = obtenerCitasGuardadas();
    const cita = citas.find(function(c) { return c.id === id; });

    if (cita) {
        cita.estado = "Cancelada";
        guardarListaCitas(citas);
        mostrarCitasCliente();
    }
}

if (verificarRol("cliente")) {

    const selectAuto = document.getElementById("auto");
    const selectServicio = document.getElementById("servicio");
    const inputFecha = document.getElementById("fecha");
    const mensaje = document.getElementById("mensajeCita");

    // No se puede elegir una fecha pasada
    inputFecha.min = hoyISO();

    // ---- Autos del cliente ----
    const autos = vehiculosDelCliente(sesion.correo);
    if (autos.length === 0) {
        selectAuto.innerHTML = '<option value="">Primero registra un auto en "Mis vehículos"</option>';
    } else {
        let opciones = '<option value="">Selecciona un auto</option>';
        autos.forEach(function(v) {
            opciones += `<option value="${v.id}">${escaparHTML(v.marca + " " + v.modelo + " " + v.anio)} (${escaparHTML(v.placas)})</option>`;
        });
        selectAuto.innerHTML = opciones;
    }

    // ---- Servicios: si el administrador ya tiene un catálogo, se usa ese ----
    const catalogo = JSON.parse(localStorage.getItem("tm_servicios"));
    if (Array.isArray(catalogo) && catalogo.length > 0) {
        let opciones = '<option value="">Selecciona un servicio</option>';
        catalogo.forEach(function(s) {
            opciones += `<option value="${escaparHTML(s.nombre)}">${escaparHTML(s.nombre)}</option>`;
        });
        selectServicio.innerHTML = opciones;
    }

    mostrarCitasCliente();

    // ---------- AGENDAR una cita ----------
    document.getElementById("formCita").addEventListener("submit", function(e) {
        e.preventDefault();

        const idAuto = Number(selectAuto.value);
        const servicio = selectServicio.value;
        const fecha = inputFecha.value;
        const hora = document.getElementById("hora").value;

        mensaje.className = "col-12 text-center text-danger";

        if (!idAuto || servicio === "" || fecha === "" || hora === "") {
            mensaje.textContent = "Completa auto, servicio, fecha y hora.";
            return;
        }
        if (fecha < hoyISO()) {
            mensaje.textContent = "La fecha ya pasó.";
            return;
        }

        // Si es hoy, la hora tampoco puede haber pasado
        const ahora = new Date();
        const horaActual = String(ahora.getHours()).padStart(2, "0") + ":" + String(ahora.getMinutes()).padStart(2, "0");
        if (fecha === hoyISO() && hora <= horaActual) {
            mensaje.textContent = "Esa hora ya pasó.";
            return;
        }

        // Horario de atención
        const problemaHorario = validarHorario(fecha, hora);
        if (problemaHorario !== "") {
            mensaje.textContent = problemaHorario;
            return;
        }

        // Disponibilidad (RF-05)
        if (hayConflictoCita(fecha, hora)) {
            mensaje.textContent = "Ese horario ya está ocupado. Elige otro.";
            return;
        }

        // Crear la cita con estado "Pendiente"
        const auto = autos.find(function(v) { return v.id === idAuto; });
        const citas = obtenerCitasGuardadas();
        citas.push({
            id: Date.now(),
            cliente: sesion.nombre,
            correo: sesion.correo,
            vehiculoId: auto.id,
            auto: auto.marca + " " + auto.modelo + " " + auto.anio,
            fecha: fecha,
            hora: hora,
            servicio: servicio,
            estado: "Pendiente"
        });
        guardarListaCitas(citas);

        mensaje.className = "col-12 text-center text-success";
        mensaje.textContent = "Cita agendada. El taller la confirmará pronto.";
        this.reset();
        mostrarCitasCliente();
    });
}
