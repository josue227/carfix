// LOGIN
const loginBtn = document.getElementById('loginBtn');

const app = document.getElementById('app');

const rolActual = document.getElementById('rolActual');

let usuarioRol = '';

// PRODUCTOS
let productos = [

  {
    nombre: 'Filtro de Aceite',
    stock: 10
  },

  {
    nombre: 'Balatas',
    stock: 5
  },

  {
    nombre: 'Batería LTH',
    stock: 3
  }

];

// MOVIMIENTOS
let movimientos = [];

// LOGIN
loginBtn.addEventListener('click', () => {

  const usuario = document.getElementById('usuario').value;

  const rol = document.getElementById('rol').value;

  if (usuario.trim() === '') {

    alert('Ingresa un usuario');

    return;

  }

  usuarioRol = rol;

  // OCULTAR PANTALLA DE INICIO
  document.querySelector('.inicio-container')
  .style.display = 'none';

  // MOSTRAR SISTEMA
  app.style.display = 'block';

  // MOSTRAR USUARIO Y ROL
  document.getElementById('usuarioActivo')
  .textContent = `${usuario} | ${rol.toUpperCase()}`;

  // MOSTRAR ROL
  rolActual.textContent = `Rol actual: ${rol}`;

  cargarProductos();

  cargarMovimientos();

  actualizarDashboard();

});

// NAVEGACIÓN
const botones = document.querySelectorAll('.menu-btn');

botones.forEach(btn => {

  btn.addEventListener('click', () => {

    const seccion = btn.dataset.section;

    document.getElementById(seccion).scrollIntoView({
      behavior: 'smooth'
    });

  });

});

// CARGAR PRODUCTOS
function cargarProductos() {

  const tabla = document.getElementById('tablaProductos');

  const select = document.getElementById('productoMovimiento');

  tabla.innerHTML = '';

  select.innerHTML = '';

  productos.forEach((producto, index) => {

    const fila = document.createElement('tr');

    fila.innerHTML = `
    
      <td>${producto.nombre}</td>

      <td>${producto.stock}</td>

      <td>

        <button 
          class="editar-btn"
          onclick="editarProducto(${index})"
        >
          Editar
        </button>

      </td>
    
    `;

    tabla.appendChild(fila);

    // SELECT
    const option = document.createElement('option');

    option.value = index;

    option.textContent = producto.nombre;

    select.appendChild(option);

  });

}

// AGREGAR PRODUCTO
document.getElementById('agregarProducto')
.addEventListener('click', () => {

  if (usuarioRol !== 'admin') {

    alert('Solo administrador puede agregar productos');

    return;

  }

  const nombre = document.getElementById('nombreProducto').value;

  const stock = parseInt(
    document.getElementById('stockProducto').value
  );

  if (nombre.trim() === '' || isNaN(stock)) {

    alert('Completa los campos');

    return;

  }

  productos.push({

    nombre,
    stock

  });

  document.getElementById('nombreProducto').value = '';

  document.getElementById('stockProducto').value = '';

  cargarProductos();

  actualizarDashboard();

});

// EDITAR PRODUCTO
function editarProducto(index) {

  if (usuarioRol !== 'admin') {

    alert('Solo administrador puede editar');

    return;

  }

  const nuevoNombre = prompt(
    'Nuevo nombre del producto:',
    productos[index].nombre
  );

  if (nuevoNombre === null || nuevoNombre.trim() === '') {

    return;

  }

  productos[index].nombre = nuevoNombre;

  cargarProductos();

}

// BOTÓN ENTRADA
document.getElementById('entradaBtn')
.addEventListener('click', () => {

  realizarMovimiento('Entrada');

});

// BOTÓN SALIDA
document.getElementById('salidaBtn')
.addEventListener('click', () => {

  realizarMovimiento('Salida');

});

// REALIZAR MOVIMIENTO
function realizarMovimiento(tipo) {

  if (
    usuarioRol !== 'admin' &&
    usuarioRol !== 'encargado'
  ) {

    alert('No tienes permisos');

    return;

  }

  const index = document.getElementById(
    'productoMovimiento'
  ).value;

  const cantidad = parseInt(
    document.getElementById('cantidadMovimiento').value
  );

  if (isNaN(cantidad) || cantidad <= 0) {

    alert('Cantidad inválida');

    return;

  }

  if (tipo === 'Salida') {

    if (productos[index].stock < cantidad) {

      alert('Stock insuficiente');

      return;

    }

    productos[index].stock -= cantidad;

  } else {

    productos[index].stock += cantidad;

  }

  movimientos.push({

    producto: productos[index].nombre,
    tipo,
    cantidad

  });

  document.getElementById('cantidadMovimiento').value = '';

  cargarMovimientos();

  cargarProductos();

  actualizarDashboard();

}

// TABLA MOVIMIENTOS
function cargarMovimientos() {

  const tabla = document.getElementById(
    'tablaMovimientos'
  );

  tabla.innerHTML = '';

  movimientos.forEach(mov => {

    const fila = document.createElement('tr');

    fila.innerHTML = `
    
      <td>${mov.producto}</td>

      <td>
        ${mov.tipo}
      </td>

      <td>
        ${mov.cantidad}
      </td>
    
    `;

    tabla.appendChild(fila);

  });

}

// DASHBOARD
function actualizarDashboard() {

  document.getElementById('totalProductos')
  .textContent = productos.length;

  let totalStock = 0;

  let stockBajo = 0;

  productos.forEach(p => {

    totalStock += p.stock;

    if (p.stock < 5) {

      stockBajo++;

    }

  });

  document.getElementById('stockTotal')
  .textContent = totalStock;

  document.getElementById('stockBajo')
  .textContent = stockBajo;

}

// EXPORTAR
document.getElementById('exportarBtn')
.addEventListener('click', () => {

  let texto = 'REPORTE CARFIX\\n\\n';

  productos.forEach(p => {

    texto += `${p.nombre} - Stock: ${p.stock}\\n`;

  });

  const blob = new Blob([texto], {
    type: 'text/plain'
  });

  const link = document.createElement('a');

  link.href = URL.createObjectURL(blob);

  link.download = 'reporte_carfix.txt';

  link.click();

});