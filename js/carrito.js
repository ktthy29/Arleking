document.addEventListener('DOMContentLoaded', () => {
  ARK.mountLayout(null);
  render();
});

function miniaturaHTML(item) {
  if (item.tipo === 'catalogo') {
    return `<img src="${item.imagen}" alt="${ARK.escapeHTML(item.nombre)}">`;
  }
  return ARK.garmentSVG(item.tipoPrenda, item.colorHex || '#9a9a9a');
}

function opcionesHTML(item) {
  const partes = [];
  if (item.color) partes.push(`Color: ${ARK.escapeHTML(item.color)}`);
  if (item.talla) partes.push(`Talla: ${ARK.escapeHTML(item.talla)}`);
  if (item.mensaje) partes.push(`Mensaje: "${ARK.escapeHTML(item.mensaje)}"`);
  if (item.tipo === 'comunidad') partes.push(`Diseño de ${ARK.escapeHTML(item.autorNombre || 'comunidad')}`);
  if (item.imagenDataUrl) partes.push('Con imagen personalizada');
  return partes.join(' · ');
}

function render() {
  const cart = ARK.getCart();
  const itemsBox = document.getElementById('carritoItems');
  const resumenBox = document.getElementById('carritoResumen');

  if (cart.length === 0) {
    itemsBox.innerHTML = '';
    resumenBox.innerHTML = `
      <div class="carrito-vacio">
        <h2>Tu carrito está vacío</h2>
        <p>Agrega abrigos, camisetas o crea tu propio diseño personalizado.</p>
        <a href="index.html" class="btn">Ir a comprar</a>
      </div>`;
    return;
  }

  itemsBox.innerHTML = cart.map(item => `
    <div class="carrito-item" data-cart-id="${item.cartId}">
      <div class="miniatura">${miniaturaHTML(item)}</div>
      <div class="detalles">
        <h3>${ARK.escapeHTML(item.nombre)}</h3>
        <div class="opciones">${opcionesHTML(item)}</div>
      </div>
      <div class="cantidad-control">
        <button data-menos="${item.cartId}">−</button>
        <span>${item.cantidad}</span>
        <button data-mas="${item.cartId}">+</button>
      </div>
      <div class="subtotal">${ARK.money(item.precioUnitario * item.cantidad)}</div>
      <button class="quitar" data-quitar="${item.cartId}" title="Eliminar">✕</button>
    </div>
  `).join('');

  const total = ARK.cartTotal();
  resumenBox.innerHTML = `
    <div class="carrito-resumen">
      <div class="linea"><span>Subtotal</span><span>${ARK.money(total)}</span></div>
      <div class="linea"><span>Envío</span><span>Se calcula en el pago</span></div>
      <div class="linea total"><span>Total</span><span>${ARK.money(total)}</span></div>
      <button id="btnIrPago" style="width:100%;margin-top:16px;">Proceder al pago</button>
    </div>`;

  itemsBox.querySelectorAll('[data-menos]').forEach(b => b.addEventListener('click', () => {
    const item = cart.find(i => i.cartId === b.dataset.menos);
    ARK.updateCartQty(item.cartId, item.cantidad - 1);
    render();
  }));
  itemsBox.querySelectorAll('[data-mas]').forEach(b => b.addEventListener('click', () => {
    const item = cart.find(i => i.cartId === b.dataset.mas);
    ARK.updateCartQty(item.cartId, item.cantidad + 1);
    render();
  }));
  itemsBox.querySelectorAll('[data-quitar]').forEach(b => b.addEventListener('click', () => {
    ARK.removeFromCart(b.dataset.quitar);
    ARK.toast('Producto eliminado del carrito');
    render();
  }));

  document.getElementById('btnIrPago').addEventListener('click', () => {
    location.href = 'checkout.html';
  });
}
