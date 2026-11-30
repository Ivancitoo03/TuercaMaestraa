// ===================== CONSUMO DE UNA API JSON =====================
// API pública de la NHTSA (gobierno de EE. UU.): marcas y modelos de vehículos. No necesita clave.
const URL_API_VEHICULOS = "https://vpic.nhtsa.dot.gov/api/vehicles";

// La API devuelve cientos de marcas; mostramos solo estas si vienen en su respuesta
const MARCAS_POPULARES = [
    "Audi", "BMW", "Chevrolet", "Chrysler", "Dodge", "Fiat", "Ford", "GMC", "Honda",
    "Hyundai", "Jeep", "Kia", "Mazda", "Mercedes-Benz", "Mitsubishi", "Nissan",
    "Peugeot", "Ram", "Renault", "Subaru", "Suzuki", "Toyota", "Volkswagen"
];

// Respaldo: si la API no responde, el formulario sigue funcionando con estos datos
const MODELOS_LOCALES = {
    "Chevrolet": ["Aveo", "Camaro", "Onix", "Silverado", "Spark", "Tahoe"],
    "Ford": ["Escape", "Explorer", "F-150", "Fiesta", "Focus", "Mustang"],
    "Honda": ["Accord", "City", "Civic", "CR-V", "HR-V"],
    "Kia": ["Forte", "Rio", "Seltos", "Sportage"],
    "Nissan": ["March", "Sentra", "Tsuru", "Versa", "X-Trail"],
    "Toyota": ["Camry", "Corolla", "Hilux", "RAV4", "Yaris"],
    "Volkswagen": ["Jetta", "Polo", "Tiguan", "Vento"]
};

// Pide una URL y devuelve el JSON ya convertido en objetos
async function pedirJSON(url) {
    // Si tarda más de 8 segundos se cancela
    const respuesta = await fetch(url, { signal: AbortSignal.timeout(8000) });

    // ok es true cuando el servidor contesta con un código 200 a 299
    if (!respuesta.ok) {
        throw new Error("La API respondió con el código " + respuesta.status);
    }
    return await respuesta.json();
}

// Devuelve { marcas: [...], origen: "api" | "local" }
async function obtenerMarcas() {
    try {
        const datos = await pedirJSON(URL_API_VEHICULOS + "/GetMakesForVehicleType/car?format=json");

        // La API manda los nombres en mayúsculas, por eso se compara en mayúsculas
        const nombresAPI = datos.Results.map(function(m) {
            return m.MakeName.toUpperCase();
        });
        const marcas = MARCAS_POPULARES.filter(function(m) {
            return nombresAPI.includes(m.toUpperCase());
        });

        if (marcas.length === 0) {
            throw new Error("La respuesta no trajo marcas conocidas");
        }
        return { marcas: marcas, origen: "api" };

    } catch (error) {
        console.warn("API de marcas no disponible, se usa la lista local:", error.message);
        return { marcas: Object.keys(MODELOS_LOCALES).sort(), origen: "local" };
    }
}

// Devuelve { modelos: [...], origen: "api" | "local" } para una marca
async function obtenerModelos(marca) {
    try {
        const url = URL_API_VEHICULOS + "/GetModelsForMake/" + encodeURIComponent(marca) + "?format=json";
        const datos = await pedirJSON(url);

        // Set elimina los modelos repetidos
        const modelos = [...new Set(datos.Results.map(function(m) {
            return m.Model_Name;
        }))].sort();

        if (modelos.length === 0) {
            throw new Error("La respuesta no trajo modelos");
        }
        return { modelos: modelos, origen: "api" };

    } catch (error) {
        console.warn("API de modelos no disponible, se usa la lista local:", error.message);
        return { modelos: MODELOS_LOCALES[marca] || [], origen: "local" };
    }
}
