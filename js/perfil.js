document.addEventListener('DOMContentLoaded', () => {
  ARK.mountLayout(null);

  if (!ARK.requireLogin('perfil.html')) return;

  const user = ARK.currentUser();
  const misDisenos = ARK.getDesigns().filter(d => d.autorId === user.id);
  const ganancias = user.ganancias || 0;

  document.getElementById('perfilCabecera').innerHTML = `
    <div>
      <h1>${ARK.escapeHTML(user.nombre)}</h1>
      <p>${ARK.escapeHTML(user.email)}</p>
    </div>
    ${misDisenos.length > 0 ? `
      <div class="ganancias-caja">
        <div class="valor">${ARK.money(ganancias)}</div>
        <div class="etiqueta">Ganancias como diseñador</div>
      </div>` : ''
    }
    <button class="secundario" id="btnLogout">Cerrar sesión</button>
  `;

  document.getElementById('btnLogout').addEventListener('click', () => {
    ARK.logout();
    location.href = 'index.html';
  });

  renderPedidos(user);
  renderDisenos(misDisenos);
});

function renderPedidos(user) {
  const box = document.getElementById('perfilPedidos');
  const pedidos = ARK.getOrders().filter(o => o.userId === user.id);

  if (pedidos.length === 0) {
    box.innerHTML = `<div class="vacio-msg">Todavía no tienes pedidos. <a href="index.html">Ir a comprar</a></div>`;
    return;
  }

  box.innerHTML = pedidos.map(p => `
    <div class="pedido-card">
      <div class="cabecera-pedido">
        <span>Pedido ${p.id}</span>
        <span>${new Date(p.fecha).toLocaleDateString('es-PA', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
        <span class="estado">${ARK.escapeHTML(p.estado)}</span>
      </div>
      <ul>
        ${p.items.map(i => `<li>${ARK.escapeHTML(i.nombre)} × ${i.cantidad} — ${ARK.money(i.precioUnitario * i.cantidad)}</li>`).join('')}
      </ul>
      <p style="font-size:13px;color:#666;">Entrega: ${ARK.escapeHTML(p.direccion.direccion)}, ${ARK.escapeHTML(p.direccion.ciudad)} · Pago: ${ARK.escapeHTML(p.metodoPago)}</p>
      <p class="total-pedido">Total: ${ARK.money(p.total)}</p>
    </div>
  `).join('');
}

function renderDisenos(misDisenos) {
  const box = document.getElementById('perfilDisenos');

  if (misDisenos.length === 0) {
    box.innerHTML = `<div class="vacio-msg">Aún no has publicado diseños. <a href="personalizar.html">Crea uno</a></div>`;
    return;
  }

  box.innerHTML = misDisenos.map(d => {
    const gananciaDeEste = (d.ventas || 0) * d.precio * (d.comision || 0.15);
    return `
    <div class="diseno-perfil-card">
      <div class="info">
        <b>${ARK.escapeHTML(d.nombre)}</b><br>
        <small>${d.ventas || 0} vendidos · ${ARK.money(d.precio)} c/u · comisión ${(d.comision * 100).toFixed(0)}%</small>
      </div>
      <div style="font-weight:bold;color:#0e6c12;">${ARK.money(gananciaDeEste)}</div>
    </div>`;
  }).join('');
}
