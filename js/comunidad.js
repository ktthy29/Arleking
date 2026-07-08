const _comentariosAbiertos = new Set();

document.addEventListener('DOMContentLoaded', () => {
  ARK.mountLayout('comunidad');
  render();
});

function designPreviewHTML(d) {
  const overlayTexto = d.mensaje ? `<div class="txt-overlay">${ARK.escapeHTML(d.mensaje)}</div>` : '';
  const overlayImg = d.imagenDataUrl ? `<img class="img-overlay" src="${d.imagenDataUrl}" alt="">` : '';
  return `
    <div class="design-preview">
      ${ARK.garmentSVG(d.tipoPrenda, d.colorHex)}
      ${overlayTexto}
      ${overlayImg}
    </div>`;
}

function render() {
  const grid = document.getElementById('designGrid');
  const designs = ARK.getDesigns();

  if (designs.length === 0) {
    grid.innerHTML = `<div class="vacio-msg">Todavía no hay diseños publicados. ¡Sé el primero en compartir el tuyo!</div>`;
    return;
  }

  grid.innerHTML = designs.map(d => `
    <div class="design-card" data-design-id="${d.id}">
      ${designPreviewHTML(d)}
      <h3>${ARK.escapeHTML(d.nombre)}</h3>
      <div class="autor">Por ${ARK.escapeHTML(d.autorNombre)}</div>
      <div class="precio">${ARK.money(d.precio)}</div>
      <div class="ventas">${d.ventas || 0} vendidos · Talla ${ARK.escapeHTML(d.talla)} · ${ARK.escapeHTML(d.colorNombre)}</div>

      <div class="buttons" style="margin-bottom:10px;">
        <button data-comprar-diseno="${d.id}">Agregar al carrito</button>
      </div>

      <button class="comentarios-toggle" data-toggle-comentarios="${d.id}">
        💬 ${(d.comentarios || []).length} comentario(s)
      </button>

      <div class="comentarios-box${_comentariosAbiertos.has(d.id) ? ' visible' : ''}" id="comentarios-${d.id}">
        ${(d.comentarios || []).map(c => `
          <div class="comentario">
            <b>${ARK.escapeHTML(c.nombre)} · ${ARK.escapeHTML(c.fecha)}</b>
            ${ARK.escapeHTML(c.texto)}
          </div>
        `).join('') || '<p class="vacio-msg" style="padding:6px 0;">Sé el primero en comentar.</p>'}

        <div class="comentario-form">
          <input type="text" placeholder="Escribe un comentario..." id="input-comentario-${d.id}" maxlength="140">
          <button data-enviar-comentario="${d.id}">Enviar</button>
        </div>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('[data-comprar-diseno]').forEach(btn => {
    btn.addEventListener('click', () => {
      const d = designs.find(x => x.id === btn.dataset.comprarDiseno);
      if (!d) return;
      ARK.addToCart({
        tipo: 'comunidad',
        disenoId: d.id,
        autorId: d.autorId,
        autorNombre: d.autorNombre,
        nombre: d.nombre,
        tipoPrenda: d.tipoPrenda,
        color: d.colorNombre,
        colorHex: d.colorHex,
        talla: d.talla,
        mensaje: d.mensaje,
        imagenDataUrl: d.imagenDataUrl,
        precioUnitario: d.precio,
        cantidad: 1
      });
      ARK.toast(`"${d.nombre}" agregado al carrito`);
    });
  });

  grid.querySelectorAll('[data-toggle-comentarios]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleComentarios;
      if (_comentariosAbiertos.has(id)) _comentariosAbiertos.delete(id);
      else _comentariosAbiertos.add(id);
      document.getElementById(`comentarios-${id}`).classList.toggle('visible');
    });
  });

  grid.querySelectorAll('[data-enviar-comentario]').forEach(btn => {
    btn.addEventListener('click', () => {
      const designId = btn.dataset.enviarComentario;
      const input = document.getElementById(`input-comentario-${designId}`);
      const texto = input.value.trim();
      if (!texto) return;

      const user = ARK.currentUser();
      if (!user) {
        ARK.toast('Inicia sesión para comentar', 'error');
        location.href = `login.html?next=comunidad.html`;
        return;
      }

      ARK.addComment(designId, user.nombre, texto);
      _comentariosAbiertos.add(designId);
      render();
    });
  });
}
