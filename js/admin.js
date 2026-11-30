if (verificarRol("administrador")) {

    // Vehículos registrados por los clientes
    document.getElementById("total_vehiculos").textContent = obtenerVehiculos().length;

    // Clientes: los de la tabla del administrador + los que se registraron en el sitio
    const guardados = JSON.parse(localStorage.getItem("tm_clientes")) || [];
    const registrados = obtenerUsuarios().filter(function(u) {
        return u.rol === "cliente" &&
               !guardados.some(function(c) { return c.correo.toLowerCase() === u.correo.toLowerCase(); });
    });
    document.getElementById("total_clientes").textContent = guardados.length + registrados.length;

    // Servicios: si ya existe el catálogo se cuenta; si no, se queda el número del HTML
    const servicios = JSON.parse(localStorage.getItem("tm_servicios"));
    if (Array.isArray(servicios)) {
        document.getElementById("total_servicios").textContent = servicios.length;
    }
}
