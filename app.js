// Productos de respaldo si falla fetch o abro el archivo sin servidor
const respaldoProductos = [
    {
        id: 1,
        title: "Pistola Táctica 9mm",
        price: 550,
        image: "pistola.png",
        description: "Diseño compacto y ergonómico, ideal para defensa personal y tiro deportivo. Alta precisión."
    },
    {
        id: 2,
        title: "Rifle Semiautomático AR",
        price: 1200,
        image: "rifle.png",
        description: "Plataforma versátil con rieles para accesorios tácticos. Calibre 5.56 NATO. Incluye mira óptica."
    },
    {
        id: 3,
        title: "Escopeta Táctica Cal. 12",
        price: 480,
        image: "escopeta.png",
        description: "Fiabilidad extrema en situaciones de defensa. Culata ajustable y capacidad de 7+1 cartuchos."
    }
];

let productos = [];
let carrito = JSON.parse(localStorage.getItem("carritoEcommerce")) || [];

// Elementos del DOM
const contenedorProductos = document.getElementById("contenedor-productos");
const listaCarrito = document.getElementById("lista-carrito");
const contadorCarrito = document.getElementById("contador-carrito");
const totalCarrito = document.getElementById("total-carrito");
const btnVaciar = document.getElementById("btn-vaciar-carrito");
const btnComprar = document.getElementById("btn-simular-compra");
const avisoCompra = document.getElementById("mensaje-compra");

const form = document.getElementById("miformulario");
const tabla = document.getElementById("mitabla");
const avisoForm = document.getElementById("mensaje-estado");

// Cargo los productos desde el JSON usando fetch
async function traerProductos() {
    try {
        const res = await fetch("./productos.json");
        if (!res.ok) {
            throw new Error("Error al leer productos.json");
        }
        productos = await res.json();
    } catch (err) {
        console.log("No cargó el JSON, uso respaldo local:", err);
        productos = respaldoProductos;
    }
    mostrarProductos(productos);
}

// Dibujo las tarjetas de productos
function mostrarProductos(lista) {
    if (!contenedorProductos) return;
    contenedorProductos.innerHTML = "";

    lista.forEach((prod) => {
        const card = document.createElement("article");
        card.className = "tarjeta";

        const descHtml = prod.description ? `<p>${prod.description}</p>` : "";

        card.innerHTML = `
            <img src="${prod.image}" alt="${prod.title}" class="img-producto">
            <h3>${prod.title}</h3>
            ${descHtml}
            <p class="precio">$${Number(prod.price).toFixed(2)}</p>
            <button type="button" class="btn-carrito">
                <i class="fas fa-shopping-cart" aria-hidden="true"></i> Agregar al carrito
            </button>
        `;

        card.querySelector(".btn-carrito").addEventListener("click", () => {
            agregarProducto(prod.id);
        });

        contenedorProductos.appendChild(card);
    });
}

// Guardo el carrito en localStorage
function guardarEnStorage() {
    localStorage.setItem("carritoEcommerce", JSON.stringify(carrito));
}

function agregarProducto(id) {
    const prod = productos.find((item) => item.id === id);
    if (!prod) return;

    const yaEsta = carrito.find((item) => item.id === id);
    if (yaEsta) {
        yaEsta.cantidad += 1;
    } else {
        carrito.push({
            id: prod.id,
            title: prod.title,
            price: Number(prod.price),
            image: prod.image,
            cantidad: 1
        });
    }

    if (avisoCompra) avisoCompra.textContent = "";
    guardarEnStorage();
    dibujarCarrito();
}

function modificarCantidad(id, cambio) {
    const prod = carrito.find((item) => item.id === id);
    if (!prod) return;

    prod.cantidad += cambio;
    if (prod.cantidad <= 0) {
        carrito = carrito.filter((item) => item.id !== id);
    }

    guardarEnStorage();
    dibujarCarrito();
}

function sacarDelCarrito(id) {
    carrito = carrito.filter((item) => item.id !== id);
    guardarEnStorage();
    dibujarCarrito();
}

function dibujarCarrito() {
    const cantidadTotal = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    if (contadorCarrito) {
        contadorCarrito.textContent = cantidadTotal;
    }

    if (!listaCarrito || !totalCarrito) return;

    if (carrito.length === 0) {
        listaCarrito.innerHTML = "<p class='text-muted text-center mb-0'>El carrito está vacío.</p>";
        totalCarrito.textContent = "0.00";
        return;
    }

    listaCarrito.innerHTML = "";
    let total = 0;

    carrito.forEach((item) => {
        const subtotal = item.price * item.cantidad;
        total += subtotal;

        const fila = document.createElement("div");
        fila.className = "item-carrito-compacto d-flex flex-wrap justify-content-between align-items-center gap-2 border rounded";
        fila.innerHTML = `
            <div class="text-start">
                <strong>${item.title}</strong>
                <span class="text-muted ms-2">($${item.price.toFixed(2)} c/u · Sub: $${subtotal.toFixed(2)})</span>
            </div>
            <div class="d-flex align-items-center gap-1">
                <button type="button" class="btn btn-sm btn-outline-secondary btn-menos" aria-label="Restar ${item.title}">-</button>
                <span class="fw-bold px-2">${item.cantidad}</span>
                <button type="button" class="btn btn-sm btn-outline-secondary btn-mas" aria-label="Sumar ${item.title}">+</button>
                <button type="button" class="btn btn-sm btn-danger btn-borrar" aria-label="Eliminar ${item.title}">Eliminar</button>
            </div>
        `;

        fila.querySelector(".btn-menos").addEventListener("click", () => modificarCantidad(item.id, -1));
        fila.querySelector(".btn-mas").addEventListener("click", () => modificarCantidad(item.id, 1));
        fila.querySelector(".btn-borrar").addEventListener("click", () => sacarDelCarrito(item.id));

        listaCarrito.appendChild(fila);
    });

    totalCarrito.textContent = total.toFixed(2);
}

if (btnVaciar) {
    btnVaciar.addEventListener("click", () => {
        carrito = [];
        guardarEnStorage();
        dibujarCarrito();
        if (avisoCompra) {
            avisoCompra.style.color = "#2c3e50";
            avisoCompra.textContent = "Se vació el carrito.";
        }
    });
}

if (btnComprar) {
    btnComprar.addEventListener("click", () => {
        if (carrito.length === 0) {
            if (avisoCompra) {
                avisoCompra.style.color = "#c0392b";
                avisoCompra.textContent = "Agregá algún producto antes de simular la compra.";
            }
            return;
        }

        const montoTotal = carrito.reduce((acc, item) => acc + item.price * item.cantidad, 0);
        carrito = [];
        guardarEnStorage();
        dibujarCarrito();

        if (avisoCompra) {
            avisoCompra.style.color = "#1e8449";
            avisoCompra.textContent = `Compra simulada ok. Total: $${montoTotal.toFixed(2)}.`;
        }
    });
}

// Validación del formulario, tabla y envío a Formspree
if (form) {
    form.addEventListener("submit", async function (e) {
        e.preventDefault();

        const nombre = document.getElementById("nombre")?.value.trim() || "";
        const email = document.getElementById("email")?.value.trim() || "";
        const mensaje = document.getElementById("mensaje")?.value.trim() || "";

        const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        if (!nombre || !email || !mensaje) {
            if (avisoForm) {
                avisoForm.style.color = "#c0392b";
                avisoForm.textContent = "Completá todos los campos.";
            }
            return;
        }

        if (!correoValido) {
            if (avisoForm) {
                avisoForm.style.color = "#c0392b";
                avisoForm.textContent = "Poné un correo válido.";
            }
            return;
        }

        if (tabla) {
            const nuevaFila = document.createElement("tr");
            nuevaFila.innerHTML = `
                <td>${nombre}</td>
                <td>${email}</td>
                <td>${mensaje}</td>
                <td>Enviado</td>
            `;
            tabla.appendChild(nuevaFila);
        }

        const urlFormspree = form.getAttribute("action");
        if (urlFormspree && !urlFormspree.includes("TU_ID_DE_FORMSPREE")) {
            try {
                const resp = await fetch(urlFormspree, {
                    method: "POST",
                    body: new FormData(form),
                    headers: { Accept: "application/json" }
                });

                if (resp.ok) {
                    if (avisoForm) {
                        avisoForm.style.color = "#1e8449";
                        avisoForm.textContent = "Mensaje enviado.";
                    }
                    form.reset();
                } else {
                    if (avisoForm) {
                        avisoForm.style.color = "#c0392b";
                        avisoForm.textContent = "No se pudo enviar por Formspree, revisá el ID.";
                    }
                }
            } catch (err) {
                if (avisoForm) {
                    avisoForm.style.color = "#c0392b";
                    avisoForm.textContent = "Error de red al enviar el mensaje.";
                }
            }
        } else {
            if (avisoForm) {
                avisoForm.style.color = "#e67e22";
                avisoForm.textContent = "Mensaje cargado en la tabla (falta poner tu ID real de Formspree).";
            }
            form.reset();
        }
    });
}

// Arranque
traerProductos();
dibujarCarrito();