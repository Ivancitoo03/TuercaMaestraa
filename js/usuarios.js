// ===================== USUARIOS (localStorage) =====================
// Las cuentas se guardan en localStorage para que sigan existiendo aunque se cierre el navegador

function obtenerUsuarios() {
    return JSON.parse(localStorage.getItem("usuarios")) || [];
}

function guardarUsuarios(usuarios) {
    localStorage.setItem("usuarios", JSON.stringify(usuarios));
}

// Crea la cuenta de administrador de prueba si todavía no existe
function sembrarAdministrador() {
    const usuarios = obtenerUsuarios();
    const existe = usuarios.some(function(u) {
        return u.rol === "administrador";
    });

    if (!existe) {
        usuarios.push({
            nombre: "Administrador",
            correo: "admin@tuercamaestra.com",
            telefono: "4770000000",
            contrasena: "Admin123",
            rol: "administrador"
        });
        guardarUsuarios(usuarios);
    }
}
sembrarAdministrador();

// ===================== SESIÓN (sessionStorage) =====================
// La sesión vive solo mientras la pestaña esté abierta (por eso se usa sessionStorage)

// Guarda la sesión SIN la contraseña
function guardarSesion(usuario) {
    const sesion = {
        nombre: usuario.nombre,
        correo: usuario.correo,
        telefono: usuario.telefono,
        rol: usuario.rol
    };
    sessionStorage.setItem("usuarioActivo", JSON.stringify(sesion));
}

// Devuelve la sesión activa o null si no hay
function obtenerSesion() {
    return JSON.parse(sessionStorage.getItem("usuarioActivo"));
}

// Enviar al usuario a la página que corresponde a su rol
function redirigirRol(rol) {
    if (rol === "cliente") {
        window.location.href = "cliente.html";
    } else if (rol === "administrador") {
        window.location.href = "admin.html";
    }
}

// ===================== CONTROL DE ACCESO POR ROLES =====================
// Devuelve true si el usuario puede ver la página y false si no
function verificarRol(rolNecesario) {
    const usuario = obtenerSesion();

    // Sin sesión: al inicio de sesión
    if (usuario === null) {
        window.location.href = "inicioSesion.html";
        return false;
    }

    // Con otro rol: a su propia página
    if (usuario.rol !== rolNecesario) {
        alert("No tienes permiso para entrar aquí.");
        redirigirRol(usuario.rol);
        return false;
    }

    mostrarNombreUsuario(usuario);
    return true;
}

// Pone el nombre real del usuario en el menú lateral
function mostrarNombreUsuario(usuario) {
    document.querySelectorAll(".perfil_cliente p").forEach(function(p) {
        p.textContent = usuario.nombre;
    });
}

// Cerrar sesión (pide confirmación)
function cerrarSesion() {
    if (confirm("¿Seguro que quieres cerrar sesión?")) {
        sessionStorage.removeItem("usuarioActivo");
        window.location.href = "inicioSesion.html";
    }
    return false;
}
