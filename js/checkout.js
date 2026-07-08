document.addEventListener('DOMContentLoaded', () => {
  ARK.mountLayout(null);

  if (!ARK.requireLogin('checkout.html')) return;

  const cart = ARK.getCart();
  if (cart.length === 0) {
    location.href = 'carrito.html';
    return;
  }

  renderResumen();
  actualizarMetodoPagoUI();

  document.querySelectorAll('input[name="metodoPago"]').forEach(r => {
    r.addEventListener('change', actualizarMetodoPagoUI);
  });

  document.getElementById('btnConfirmarPedido').addEventListener('click', confirmarPedido);
});

function renderResumen() {
  const cart = ARK.getCart();
  const box = document.getElementById('resumenItems');
  box.innerHTML = cart.map(i => `
    <div class="linea-item">
      <span>${ARK.escapeHTML(i.nombre)} × ${i.cantidad}</span>
      <span>${ARK.money(i.precioUnitario * i.cantidad)}</span>
    </div>
  `).join('');
  document.getElementById('resumenTotal').textContent = ARK.money(ARK.cartTotal());
}

function actualizarMetodoPagoUI() {
  const metodo = document.querySelector('input[name="metodoPago"]:checked').value;
  document.getElementById('labelYappy').classList.toggle('seleccionado', metodo === 'Yappy');
  document.getElementById('labelTransferencia').classList.toggle('seleccionado', metodo === 'Transferencia bancaria');
  document.getElementById('infoYappy').classList.toggle('visible', metodo === 'Yappy');
  document.getElementById('infoTransferencia').classList.toggle('visible', metodo === 'Transferencia bancaria');
}

function confirmarPedido() {
  const errBox = document.getElementById('checkoutError');
  errBox.classList.remove('visible');

  const nombre = document.getElementById('chkNombre').value.trim();
  const telefono = document.getElementById('chkTelefono').value.trim();
  const direccion = document.getElementById('chkDireccion').value.trim();
  const ciudad = document.getElementById('chkCiudad').value.trim();
  const notas = document.getElementById('chkNotas').value.trim();
  const metodo = document.querySelector('input[name="metodoPago"]:checked').value;
  const refYappy = document.getElementById('refYappy').value.trim();
  const refTransferencia = document.getElementById('refTransferencia').value.trim();

  if (!nombre || !telefono || !direccion || !ciudad) {
    return mostrarError('Completa todos los campos obligatorios de entrega.');
  }
  if (metodo === 'Yappy' && !refYappy) {
    return mostrarError('Ingresa el código de referencia de Yappy.');
  }
  if (metodo === 'Transferencia bancaria' && !refTransferencia) {
    return mostrarError('Ingresa el número de referencia de la transferencia.');
  }

  function mostrarError(msg) {
    errBox.textContent = msg;
    errBox.classList.add('visible');
  }

  const cart = ARK.getCart();
  const orden = ARK.createOrder({
    userId: ARK.currentUser().id,
    items: cart,
    total: ARK.cartTotal(),
    direccion: { nombre, telefono, direccion, ciudad, notas },
    metodoPago: metodo,
    referencia: metodo === 'Yappy' ? refYappy : refTransferencia
  });

  ARK.clearCart();
  location.href = `confirmacion.html?id=${orden.id}`;
}
