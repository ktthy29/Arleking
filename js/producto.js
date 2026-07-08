document.addEventListener('DOMContentLoaded', () => {
  ARK.mountLayout(null);

  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  const producto = ARK.getProduct(id);
  const contenedor = document.getElementById('productoContenido');

  if (!producto) {
    contenedor.innerHTML = `
      <div style="text-align:center; padding:60px 20px; width:100%;">
        <h1>Producto no encontrado</h1>
        <p>El producto que buscas no existe o fue removido.</p>
        <a href="index.html" class="btn" style="text-decoration:none;">Volver al inicio</a>
      </div>`;
    return;
  }

  document.title = `Arleking | ${producto.nombre}`;

  contenedor.innerHTML = `
    <div class="galeria">
      <img src="${producto.imagen}" class="imagen-principal" id="imgPrincipal" alt="${ARK.escapeHTML(producto.nombre)}">
      <div class="miniaturas">
        <img src="${producto.imagen}" class="activa">
      </div>
    </div>

    <div class="info-producto">
      <h1>${ARK.escapeHTML(producto.nombre)}</h1>
      <p class="precio">${ARK.money(producto.precio)}</p>
      <p>${ARK.escapeHTML(producto.descripcion)}</p>

      <label>Color</label>
      <select id="selColor">
        ${producto.colores.map(c => `<option value="${c}">${c}</option>`).join('')}
      </select>

      <label>Talla</label>
      <select id="selTalla">
        ${producto.tallas.map(t => `<option value="${t}">${t}</option>`).join('')}
      </select>

      <label>Cantidad</label>
      <input type="number" id="inpCantidad" value="1" min="1">

      <div class="acciones">
        <button class="secundario" id="btnAgregarCarrito">Añadir al carrito</button>
        <button id="btnComprarAhora">Comprar ahora</button>
      </div>
    </div>
  `;

  function itemDesdeFormulario() {
    return {
      tipo: 'catalogo',
      productId: producto.id,
      nombre: producto.nombre,
      imagen: producto.imagen,
      color: document.getElementById('selColor').value,
      talla: document.getElementById('selTalla').value,
      precioUnitario: producto.precio,
      cantidad: Math.max(1, parseInt(document.getElementById('inpCantidad').value, 10) || 1)
    };
  }

  document.getElementById('btnAgregarCarrito').addEventListener('click', () => {
    ARK.addToCart(itemDesdeFormulario());
    ARK.toast(`${producto.nombre} agregado al carrito`);
  });

  document.getElementById('btnComprarAhora').addEventListener('click', () => {
    ARK.addToCart(itemDesdeFormulario());
    location.href = 'carrito.html';
  });
});
