// Solo entra el rol "cliente"
const sesion = obtenerSesion();

// ---------- MOSTRAR los vehículos del cliente ----------
function mostrarVehiculos() {
    const lista = document.getElementById("listaVehiculos");
    const vehiculos = vehiculosDelCliente(sesion.correo);

    if (vehiculos.length === 0) {
        lista.innerHTML = '<p class="text-center">Aún no has registrado vehículos. Pulsa "Agregar auto".</p>';
        return;
    }

    let datos = "";
    vehiculos.forEach(function(v) {
        datos += `
        <article class="vehiculo_cliente row align-items-center g-3 mb-4">
            <div class="col-12 col-sm-4 text-center">
                <i class="bi bi-car-front-fill icono_vehiculo"></i>
            </div>
            <div class="col-12 col-sm-8">
                <div class="datos_vehiculo"><span>Marca:</span><span>${escaparHTML(v.marca)}</span></div>
                <div class="datos_vehiculo"><span>Modelo:</span><span>${escaparHTML(v.modelo)}</span></div>
                <div class="datos_vehiculo"><span>Placas:</span><span>${escaparHTML(v.placas)}</span></div>
                <div class="datos_vehiculo"><span>Año:</span><span>${v.anio}</span></div>
                <div class="datos_vehiculo"><span>Kilometraje:</span><span>${v.kilometraje} km</span></div>
                <button type="button" class="btn btn-sm btn-outline-danger mt-2" onclick="eliminarVehiculo(${v.id})">
                    <i class="bi bi-trash"></i> Eliminar
                </button>
            </div>
        </article>`;
    });
    lista.innerHTML = datos;
}

// ---------- ELIMINAR un vehículo ----------
function eliminarVehiculo(id) {
    if (confirm("¿Eliminar este vehículo?")) {
        const vehiculos = obtenerVehiculos().filter(function(v) {
            return v.id !== id;
        });
        guardarVehiculos(vehiculos);
        mostrarVehiculos();
    }
}

// ---------- MARCAS y MODELOS desde la API ----------
async function cargarMarcas() {
    const selectMarca = document.getElementById("marca");
    const estado = document.getElementById("estadoApi");

    const resultado = await obtenerMarcas();

    let opciones = '<option value="">Selecciona una marca</option>';
    resultado.marcas.forEach(function(marca) {
        opciones += `<option value="${marca}">${marca}</option>`;
    });
    selectMarca.innerHTML = opciones;

    if (resultado.origen === "api") {
        estado.textContent = "Marcas cargadas desde la API de la NHTSA.";
    } else {
        estado.textContent = "No hay conexión con la API: se usa una lista local.";
    }
}

async function cargarModelos(marca) {
    const datalist = document.getElementById("listaModelos");
    const inputModelo = document.getElementById("modelo");
    const estado = document.getElementById("estadoApi");

    inputModelo.value = "";
    datalist.innerHTML = "";

    if (marca === "") {
        return;
    }

    estado.textContent = "Cargando modelos...";
    const resultado = await obtenerModelos(marca);

    let opciones = "";
    resultado.modelos.forEach(function(modelo) {
        opciones += `<option value="${escaparHTML(modelo)}"></option>`;
    });
    datalist.innerHTML = opciones;

    if (resultado.origen === "api") {
        estado.textContent = resultado.modelos.length + " modelos cargados desde la API.";
    } else {
        estado.textContent = "Modelos desde la lista local. Si no aparece el tuyo, escríbelo.";
    }
}

// ---------- REGISTRAR un vehículo ----------
if (verificarRol("cliente")) {

    mostrarVehiculos();
    cargarMarcas();

    document.getElementById("marca").addEventListener("change", function() {
        cargarModelos(this.value);
    });

    document.getElementById("formVehiculo").addEventListener("submit", function(e) {
        e.preventDefault();

        const marca = document.getElementById("marca").value;
        const modelo = document.getElementById("modelo").value.trim();
        const anio = Number(document.getElementById("anio").value);
        const placas = document.getElementById("placas").value.trim().toUpperCase();
        const kilometraje = Number(document.getElementById("kilometraje").value);
        const mensaje = document.getElementById("mensajeVehiculo");
        const anioMaximo = new Date().getFullYear() + 1;

        mensaje.className = "col-12 text-center text-danger";

        // Validaciones
        if (marca === "" || modelo === "") {
            mensaje.textContent = "Elige la marca y el modelo.";
            return;
        }
        if (!Number.isInteger(anio) || anio < 1950 || anio > anioMaximo) {
            mensaje.textContent = "El año debe estar entre 1950 y " + anioMaximo + ".";
            return;
        }
        if (!/^[A-Z0-9-]{5,8}$/.test(placas)) {
            mensaje.textContent = "Las placas deben tener de 5 a 8 letras o números.";
            return;
        }
        if (isNaN(kilometraje) || kilometraje < 0) {
            mensaje.textContent = "El kilometraje no es válido.";
            return;
        }

        // Las placas no se pueden repetir
        const repetida = obtenerVehiculos().some(function(v) {
            return v.placas === placas;
        });
        if (repetida) {
            mensaje.textContent = "Esas placas ya están registradas.";
            return;
        }

        // Guardar: leer arreglo, agregar y volver a guardar
        const vehiculos = obtenerVehiculos();
        vehiculos.push({
            id: Date.now(),
            correo: sesion.correo,
            marca: marca,
            modelo: modelo,
            anio: anio,
            placas: placas,
            kilometraje: kilometraje
        });
        guardarVehiculos(vehiculos);

        mensaje.className = "col-12 text-center text-success";
        mensaje.textContent = "Vehículo registrado.";
        this.reset();
        document.getElementById("listaModelos").innerHTML = "";
        mostrarVehiculos();
    });
}
