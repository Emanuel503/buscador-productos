const form = document.getElementById("form-busqueda");
const input = document.getElementById("campo-busqueda");
const mensaje = document.getElementById("mensaje");
const resultado = document.getElementById("resultado");
const btnAnterior = document.getElementById("btn-anterior");
const btnSiguiente = document.getElementById("btn-siguiente");

const API_URL = "https://dummyjson.com/products/search";
const LIMIT = 10;
const SIN_IMAGEN = "assets/sin-imagen.png";

let terminoActual = "";
let skip = 0;
let total = 0;

function actualizarBotones() {
  btnAnterior.disabled = skip === 0;
  btnSiguiente.disabled = skip + LIMIT >= total;
}

async function buscar(termino, offset) {
  resultado.textContent = "";
  mensaje.textContent = "Buscando...";
  btnAnterior.disabled = true;
  btnSiguiente.disabled = true;

  try {
    const url = `${API_URL}?q=${encodeURIComponent(termino)}&limit=${LIMIT}&skip=${offset}`;
    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    total = datos.total ?? 0;

    if (!datos.products || datos.products.length === 0) {
      mensaje.textContent = `No se encontraron productos para "${termino}".`;
      return;
    }

    mensaje.textContent = "";

    datos.products.forEach((p) => {
      const card = document.createElement("article");
      card.className = "card";

      const imagen = document.createElement("img");
      imagen.src = p.images?.[0] || SIN_IMAGEN;
      imagen.alt = p.title || "Producto sin imagen";
      imagen.loading = "lazy";
      imagen.addEventListener(
        "error",
        () => {
          imagen.src = SIN_IMAGEN;
        },
        { once: true }
      );

      const titulo = document.createElement("h2");
      titulo.textContent = p.title;

      const precio = document.createElement("p");
      precio.className = "precio";
      precio.textContent = `$${p.price}`;

      const categoria = document.createElement("p");
      categoria.textContent = `Categoría: ${p.category}`;

      const stock = document.createElement("p");
      stock.textContent = `Stock: ${p.stock} unidades`;

      card.append(imagen, titulo, precio, categoria, stock);
      resultado.appendChild(card);
    });

    actualizarBotones();
  } catch (error) {
    mensaje.textContent =
      "Ocurrió un error al buscar. Revisá tu conexión e intentá de nuevo.";
    console.error(error);
  }
}

form.addEventListener("submit", (evento) => {
  evento.preventDefault();

  // Limpiar y normalizar el término
  const termino = input.value.trim().toLowerCase();

  if (!termino) {
    resultado.textContent = "";
    mensaje.textContent = "Ingresá un término de búsqueda.";
    terminoActual = "";
    skip = 0;
    total = 0;
    btnAnterior.disabled = true;
    btnSiguiente.disabled = true;
    return;
  }

  terminoActual = termino;
  skip = 0;
  buscar(terminoActual, skip);
});

btnAnterior.addEventListener("click", () => {
  if (skip === 0) return;

  skip = Math.max(0, skip - LIMIT);
  buscar(terminoActual, skip);
});

btnSiguiente.addEventListener("click", () => {
  if (skip + LIMIT >= total) return;

  skip += LIMIT;
  buscar(terminoActual, skip);
});
