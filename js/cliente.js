if (verificarRol("cliente")) {

    const sesion = obtenerSesion();

    // "BIENVENIDO" + primer nombre
    document.getElementById("nombreBienvenida").textContent = sesion.nombre.split(" ")[0].toUpperCase();

    const contenedor = document.getElementById("resumenVehiculos");
    const vehiculos = vehiculosDelCliente(sesion.correo);

    // Citas activas de este cliente
    const citasActivas = obtenerCitasGuardadas().filter(function(c) {
        return c.correo === sesion.correo &&
               (c.estado === "Pendiente" || c.estado === "Confirmada" || c.estado === "En proceso");
    });

    if (vehiculos.length === 0) {
        contenedor.innerHTML = `
            <p class="text-center">Todavía no tienes vehículos registrados.</p>
            <p class="text-center"><a href="misVehiculos.html" class="btn btn_coral rounded-pill px-4">REGISTRAR UN AUTO</a></p>`;
    } else {
        let datos = "";
        vehiculos.forEach(function(v) {
            // Próxima cita de ese vehículo (la más cercana)
            const proximas = citasActivas
                .filter(function(c) { return c.vehiculoId === v.id; })
                .sort(function(a, b) { return (a.fecha + a.hora).localeCompare(b.fecha + b.hora); });
            const cita = proximas[0];

            datos += `
            <article class="vehiculo_cliente row align-items-center g-3 mb-4">
                <div class="col-12 col-sm-4 text-center">
                    <i class="bi bi-car-front-fill icono_vehiculo"></i>
                </div>
                <div class="col-12 col-sm-8">
                    <h2 class="nombre_vehiculo">${escaparHTML(v.marca + " " + v.modelo + " " + v.anio)}</h2>
                    <div class="datos_vehiculo">
                        <span>Próxima cita:</span>
                        <span>${cita ? fechaDMY(cita.fecha) + " " + cita.hora : "Sin cita"}</span>
                    </div>
                    <div class="datos_vehiculo">
                        <span>Estado:</span>
                        <span>${cita ? cita.estado : "Sin servicios pendientes"}</span>
                    </div>
                </div>
            </article>`;
        });
        contenedor.innerHTML = datos;
    }
}
