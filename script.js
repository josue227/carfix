const loginForm = document.getElementById("loginForm");
const loginPage = document.getElementById("loginPage");
const app = document.getElementById("app");

const usuarioInput = document.getElementById("usuario");
const passwordInput = document.getElementById("password");
const rolInput = document.getElementById("rol");

const usuarioActivoSpan = document.getElementById("usuarioActivo");
const rolActivoSpan = document.getElementById("rolActivo");

const logoutBtn = document.getElementById("logoutBtn");

const nombreProducto = document.getElementById("nombreProducto");
const stockProducto = document.getElementById("stockProducto");
const agregarProductoBtn = document.getElementById("agregarProducto");
const tablaProductos = document.getElementById("tablaProductos");

const productoMovimiento = document.getElementById("productoMovimiento");
const cantidadMovimiento = document.getElementById("cantidadMovimiento");
const entradaBtn = document.getElementById("entradaBtn");
const salidaBtn = document.getElementById("salidaBtn");
const tablaMovimientos = document.getElementById("tablaMovimientos");

const totalProductos = document.getElementById("totalProductos");
const stockTotal = document.getElementById("stockTotal");
const stockBajo = document.getElementById("stockBajo");
const rolActual = document.getElementById("rolActual");

let usuarioActivo = "";
let usuarioRol = "";

let productos = JSON.parse(localStorage.getItem("productos")) || [
  { nombre: "Filtro de aceite", stock: 10 },
  { nombre: "Bujía", stock: 5 },
  { nombre: "Balata", stock: 2 }
];

let movimientos = JSON.parse(localStorage.getItem("movimientos")) || [];

const usuarios = [
  { usuario: "admin", password: "1234", rol: "admin" },
  { usuario: "almacen", password: "1234", rol: "encargado" },
  { usuario: "empleado", password: "1234", rol: "empleado" }
];

loginForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const usuario = usuarioInput.value.trim();
  const password = passwordInput.value.trim();
  const rol = rolInput.value;

  const usuarioEncontrado = usuarios.find(function (u) {
    return u.usuario === usuario && u.password === password && u.rol === rol;
  });

  if (!usuarioEncontrado) {
    alert("Usuario, contraseña o rol incorrectos");
    return;
  }

  usuarioActivo = usuarioEncontrado.usuario;
  usuarioRol = usuarioEncontrado.rol;

  loginPage.style.display = "none";
  app.style.display = "block";

  usuarioActivoSpan.textContent = usuarioActivo;
  rolActivoSpan.textContent = obtenerNombreRol(usuarioRol);
  rolActual.textContent = "Rol actual: " + obtenerNombreRol(usuarioRol);

  cargarProductos();
  cargarMovimientos();
  actualizarDashboard();
  aplicarPermisosPorRol();
});

function obtenerNombreRol(rol) {
  if (rol === "admin") return "Administrador";
  if (rol === "encargado") return "Encargado de almacén";
  if (rol === "empleado") return "Empleado";
  return "";
}

logoutBtn.addEventListener("click", function () {
  app.style.display = "none";
  loginPage.style.display = "grid";

  usuarioInput.value = "";
  passwordInput.value = "";
  rolInput.value = "";

  usuarioActivo = "";
  usuarioRol = "";
});

document.querySelectorAll(".menu-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    const sectionId = btn.getAttribute("data-section");

    document.querySelectorAll(".section").forEach(function (section) {
      section.classList.remove("active");
    });

    document.querySelectorAll(".menu-btn").forEach(function (menuBtn) {
      menuBtn.classList.remove("active-menu");
    });

    document.getElementById(sectionId).classList.add("active");
    btn.classList.add("active-menu");
  });
});

agregarProductoBtn.addEventListener("click", function () {
  const nombre = nombreProducto.value.trim();
  const stock = Number(stockProducto.value);

  if (usuarioRol !== "admin") {
    alert("Solo el administrador puede agregar productos");
    return;
  }

  if (nombre === "" || stockProducto.value === "") {
    alert("Completa todos los campos");
    return;
  }

  if (stock < 0) {
    alert("El stock no puede ser negativo");
    return;
  }

  const existe = productos.some(function (p) {
    return p.nombre.toLowerCase() === nombre.toLowerCase();
  });

  if (existe) {
    alert("Ese producto ya existe");
    return;
  }

  productos.push({
    nombre: nombre,
    stock: stock
  });

  guardarDatos();
  cargarProductos();
  actualizarDashboard();

  nombreProducto.value = "";
  stockProducto.value = "";
});

function cargarProductos() {
  tablaProductos.innerHTML = "";
  productoMovimiento.innerHTML = "";

  productos.forEach(function (producto, index) {
    const estado = producto.stock <= 3
      ? '<span class="stock-bajo">Stock bajo</span>'
      : '<span class="stock-ok">Disponible</span>';

    tablaProductos.innerHTML += `
      <tr>
        <td>${producto.nombre}</td>
        <td>${producto.stock}</td>
        <td>${estado}</td>
        <td>
          <button class="editar-btn" onclick="editarProducto(${index})">Editar</button>
          <button class="eliminar-btn" onclick="eliminarProducto(${index})">Eliminar</button>
        </td>
      </tr>
    `;

    productoMovimiento.innerHTML += `
      <option value="${index}">${producto.nombre}</option>
    `;
  });
}

function editarProducto(index) {
  if (usuarioRol !== "admin") {
    alert("Solo el administrador puede editar productos");
    return;
  }

  const nuevoNombre = prompt("Nuevo nombre:", productos[index].nombre);
  const nuevoStock = prompt("Nuevo stock:", productos[index].stock);

  if (nuevoNombre === null || nuevoStock === null) {
    return;
  }

  if (nuevoNombre.trim() === "" || Number(nuevoStock) < 0) {
    alert("Datos inválidos");
    return;
  }

  productos[index].nombre = nuevoNombre.trim();
  productos[index].stock = Number(nuevoStock);

  guardarDatos();
  cargarProductos();
  actualizarDashboard();
}

function eliminarProducto(index) {
  if (usuarioRol !== "admin") {
    alert("Solo el administrador puede eliminar productos");
    return;
  }

  const confirmar = confirm("¿Seguro que deseas eliminar este producto?");

  if (!confirmar) {
    return;
  }

  productos.splice(index, 1);

  guardarDatos();
  cargarProductos();
  actualizarDashboard();
}

entradaBtn.addEventListener("click", function () {
  registrarMovimiento("Entrada");
});

salidaBtn.addEventListener("click", function () {
  registrarMovimiento("Salida");
});

function registrarMovimiento(tipo) {
  if (usuarioRol === "empleado") {
    alert("El empleado solo puede consultar información");
    return;
  }

  const index = Number(productoMovimiento.value);
  const cantidad = Number(cantidadMovimiento.value);

  if (productoMovimiento.value === "" || cantidadMovimiento.value === "") {
    alert("Completa los datos del movimiento");
    return;
  }

  if (cantidad <= 0) {
    alert("La cantidad debe ser mayor a cero");
    return;
  }

  if (tipo === "Salida" && cantidad > productos[index].stock) {
    alert("No hay suficiente stock para realizar la salida");
    return;
  }

  if (tipo === "Entrada") {
    productos[index].stock += cantidad;
  } else {
    productos[index].stock -= cantidad;
  }

  movimientos.unshift({
    producto: productos[index].nombre,
    tipo: tipo,
    cantidad: cantidad,
    usuario: usuarioActivo,
    fecha: new Date().toLocaleString()
  });

  guardarDatos();
  cargarProductos();
  cargarMovimientos();
  actualizarDashboard();

  cantidadMovimiento.value = "";
}

function cargarMovimientos() {
  tablaMovimientos.innerHTML = "";

  movimientos.forEach(function (mov) {
    const claseTipo = mov.tipo === "Entrada" ? "entrada" : "salida";
    const simbolo = mov.tipo === "Entrada" ? "↑" : "↓";
    const signo = mov.tipo === "Entrada" ? "+" : "-";

    tablaMovimientos.innerHTML += `
      <tr>
        <td>
          <span class="${claseTipo}">
            ${simbolo} ${mov.tipo}
          </span>
        </td>
        <td>${mov.producto}</td>
        <td>
          <span class="${claseTipo}">
            ${signo}${mov.cantidad}
          </span>
        </td>
        <td>${mov.usuario}</td>
        <td>${mov.fecha}</td>
      </tr>
    `;
  });
}

function actualizarDashboard() {
  totalProductos.textContent = productos.length;

  const totalStock = productos.reduce(function (total, producto) {
    return total + producto.stock;
  }, 0);

  const bajos = productos.filter(function (producto) {
    return producto.stock <= 3;
  }).length;

  stockTotal.textContent = totalStock;
  stockBajo.textContent = bajos;
}

function aplicarPermisosPorRol() {
  const botonesProductos = document.querySelectorAll("#productos button");
  const botonesMovimientos = document.querySelectorAll("#movimientos button");

  botonesProductos.forEach(function (btn) {
    btn.disabled = false;
  });

  botonesMovimientos.forEach(function (btn) {
    btn.disabled = false;
  });

  if (usuarioRol === "empleado") {
    botonesProductos.forEach(function (btn) {
      btn.disabled = true;
    });

    botonesMovimientos.forEach(function (btn) {
      btn.disabled = true;
    });
  }

  if (usuarioRol === "encargado") {
    agregarProductoBtn.disabled = true;
  }
}

function guardarDatos() {
  localStorage.setItem("productos", JSON.stringify(productos));
  localStorage.setItem("movimientos", JSON.stringify(movimientos));
}

document.getElementById("exportarBtn").addEventListener("click", function () {
  let reporte = "REPORTE CARFIX\n\n";

  reporte += "PRODUCTOS:\n";
  productos.forEach(function (p) {
    reporte += `Producto: ${p.nombre} | Stock: ${p.stock}\n`;
  });

  reporte += "\nMOVIMIENTOS:\n";
  movimientos.forEach(function (m) {
    reporte += `${m.fecha} | ${m.tipo} | ${m.producto} | Cantidad: ${m.cantidad} | Usuario: ${m.usuario}\n`;
  });

  const archivo = new Blob([reporte], { type: "text/plain" });
  const enlace = document.createElement("a");

  enlace.href = URL.createObjectURL(archivo);
  enlace.download = "reporte-carfix.txt";
  enlace.click();
});

document.querySelector('[data-section="dashboard"]').classList.add("active-menu");