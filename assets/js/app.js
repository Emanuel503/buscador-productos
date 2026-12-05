const form = document.getElementById("form-busqueda");
const input = document.getElementById("campo-busqueda");
const mensaje = document.getElementById("mensaje");
const resultado = document.getElementById("resultado");

const API_URL = "https://dummyjson.com/products/search";

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  // Limpiar búsqueda anterior
  resultado.textContent = "";
  mensaje.textContent = "";

  // Limpiar y normalizar el término
  const termino = input.value.trim().toLowerCase();

  if (!termino) {
    mensaje.textContent = "Ingresá un término de búsqueda.";
    return;
  }

  mensaje.textContent = "Buscando...";

  try {
    const url = `${API_URL}?q=${encodeURIComponent(termino)}&limit=10&skip=0`;
    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status}`);
    }

    const datos = await respuesta.json();

    if (!datos.products || datos.products.length === 0) {
      mensaje.textContent = `No se encontraron productos para "${termino}".`;
      return;
    }

    mensaje.textContent = "";
    resultado.textContent = JSON.stringify(datos, null, 2);
  } catch (error) {
    mensaje.textContent =
      "Ocurrió un error al buscar. Revisá tu conexión e intentá de nuevo.";
    console.error(error);
  }
});
