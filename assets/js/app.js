const form = document.getElementById("form-busqueda");
const input = document.getElementById("campo-busqueda");
const mensaje = document.getElementById("mensaje");
const resultado = document.getElementById("resultado");
const btnAnterior = document.getElementById("btn-anterior");
const btnSiguiente = document.getElementById("btn-siguiente");
const cacheSection = document.getElementById("cache");
const badges = document.getElementById("badges");

const API_URL = "https://dummyjson.com/products/search";
const LIMIT = 10;
const MAX_CACHE = 5;
const SIN_IMAGEN = "assets/sin-imagen.png";

let terminoActual = "";
let skip = 0;
let total = 0;
let cache = []; // [{ termino, productos, total }]

function actualizarBotones() {
  btnAnterior.disabled = skip === 0;
  btnSiguiente.disabled = skip + LIMIT >= total;
}

function renderProductos(productos) {
  resultado.replaceChildren();

  productos.forEach((p) => {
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
}

function renderCache() {
  badges.replaceChildren();
  cacheSection.hidden = cache.length === 0;

  cache.forEach(({ termino }) => {
    const badge = document.createElement("button");
    badge.type = "button";
    badge.className = "badge";
    badge.textContent = termino;
    badge.addEventListener("click", () => usarCache(termino));
    badges.appendChild(badge);
  });
}

function guardarEnCache(termino, productos, totalProductos) {
  const indice = cache.findIndex((e) => e.termino === termino);
  if (indice !== -1) {
    cache.splice(indice, 1);
  }

  cache.push({ termino, productos, total: totalProductos });

  if (cache.length > MAX_CACHE) {
    cache.shift();
  }

  renderCache();
}

function usarCache(termino) {
  const indice = cache.findIndex((e) => e.termino === termino);
  if (indice === -1) return;

  // La búsqueda usada pasa a ser la más reciente
  const entrada = cache.splice(indice, 1)[0];
  cache.push(entrada);
  renderCache();

  input.value = termino;
  terminoActual = termino;
  skip = 0;
  total = entrada.total;
  mensaje.textContent = "";
  renderProductos(entrada.productos);
  actualizarBotones();
}

async function buscar(termino, offset, guardar = false) {
  resultado.replaceChildren();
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
    renderProductos(datos.products);

    if (guardar) {
      guardarEnCache(termino, datos.products, total);
    }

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
    resultado.replaceChildren();
    mensaje.textContent = "Ingresá un término de búsqueda.";
    terminoActual = "";
    skip = 0;
    total = 0;
    btnAnterior.disabled = true;
    btnSiguiente.disabled = true;
    return;
  }

  // Si ya está en cache, se reutiliza sin volver a llamar a la API
  if (cache.some((e) => e.termino === termino)) {
    usarCache(termino);
    return;
  }

  terminoActual = termino;
  skip = 0;
  buscar(terminoActual, skip, true);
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
