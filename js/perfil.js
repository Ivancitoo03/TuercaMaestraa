function mostrarPerfil(usuario) {
    document.getElementById("perfilNombre").textContent = usuario.nombre;
    document.getElementById("perfilCorreo").textContent = usuario.correo;
    document.getElementById("perfilTelefono").textContent = usuario.telefono;
}

if (verificarRol("cliente")) {

    mostrarPerfil(obtenerSesion());

    const panel = document.getElementById("panelEditar");

    // Al abrir el formulario se llena con los datos actuales
    panel.addEventListener("show.bs.collapse", function() {
        const sesion = obtenerSesion();
        document.getElementById("editarNombre").value = sesion.nombre;
        document.getElementById("editarTelefono").value = sesion.telefono;
        document.getElementById("mensajePerfil").textContent = "";
    });

    document.getElementById("formPerfil").addEventListener("submit", function(e) {
        e.preventDefault();

        const nombre = document.getElementById("editarNombre").value.trim();
        const telefono = document.getElementById("editarTelefono").value.trim();
        const mensaje = document.getElementById("mensajePerfil");

        if (nombre === "") {
            mensaje.className = "small mt-2 text-danger";
            mensaje.textContent = "Escribe tu nombre.";
            return;
        }
        // El teléfono debe tener al menos 10 dígitos
        if (telefono.replace(/\D/g, "").length < 10) {
            mensaje.className = "small mt-2 text-danger";
            mensaje.textContent = "El teléfono debe tener al menos 10 dígitos.";
            return;
        }

        // Actualizar la cuenta guardada en localStorage (se busca por correo)
        const sesion = obtenerSesion();
        const usuarios = obtenerUsuarios();
        const posicion = usuarios.findIndex(function(u) { return u.correo === sesion.correo; });

        if (posicion !== -1) {
            usuarios[posicion].nombre = nombre;
            usuarios[posicion].telefono = telefono;
            guardarUsuarios(usuarios);
            guardarSesion(usuarios[posicion]);          // actualiza también la sesión
        }

        mostrarPerfil(obtenerSesion());
        mostrarNombreUsuario(obtenerSesion());
        mensaje.className = "small mt-2 text-success";
        mensaje.textContent = "Datos actualizados.";
    });
}
