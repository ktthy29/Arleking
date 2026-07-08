document.addEventListener('DOMContentLoaded', () => {
  ARK.mountLayout('personalizar');

  const selTipo = document.getElementById('selTipoPrenda');
  const swatchesBox = document.getElementById('colorSwatches');
  const selTalla = document.getElementById('selTallaPers');
  const inpCantidad = document.getElementById('inpCantidadPers');
  const inpMensaje = document.getElementById('inpMensaje');
  const inpImagen = document.getElementById('inpImagen');

  const previewGarment = document.getElementById('previewGarment');
  const previewTexto = document.getElementById('previewTexto');
  const previewImagen = document.getElementById('previewImagen');
  const previewPrecio = document.getElementById('previewPrecio');

  const chkCompartir = document.getElementById('chkCompartir');
  const camposCompartir = document.getElementById('camposCompartir');
  const inpNombreDiseno = document.getElementById('inpNombreDiseno');
  const inpPrecioDiseno = document.getElementById('inpPrecioDiseno');

  let colorSeleccionado = 'Negro';
  let imagenDataUrl = null;

  // Construir swatches de color
  Object.entries(ARK.COLORES).forEach(([nombre, hex]) => {
    const sw = document.createElement('div');
    sw.className = 'color-swatch' + (nombre === colorSeleccionado ? ' selected' : '');
    sw.style.background = hex;
    sw.title = nombre;
    sw.dataset.color = nombre;
    sw.addEventListener('click', () => {
      colorSeleccionado = nombre;
      document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('selected'));
      sw.classList.add('selected');
      render();
    });
    swatchesBox.appendChild(sw);
  });

  function precioActual() {
    const base = ARK.PRECIOS_BASE[selTipo.value] || 20;
    const extraImagen = imagenDataUrl ? 3 : 0;
    const extraMensaje = inpMensaje.value.trim() ? 2 : 0;
    return base + extraImagen + extraMensaje;
  }

  function render() {
    const hex = ARK.COLORES[colorSeleccionado];
    previewGarment.innerHTML = ARK.garmentSVG(selTipo.value, hex);
    previewTexto.textContent = inpMensaje.value.trim();

    if (imagenDataUrl) {
      previewImagen.src = imagenDataUrl;
      previewImagen.style.display = 'block';
    } else {
      previewImagen.style.display = 'none';
    }

    const precio = precioActual();
    previewPrecio.textContent = ARK.money(precio);
    if (!inpPrecioDiseno.dataset.tocado) {
      inpPrecioDiseno.value = (precio + 4).toFixed(2);
    }
  }

  selTipo.addEventListener('change', render);
  selTalla.addEventListener('change', render);
  inpMensaje.addEventListener('input', render);

  inpImagen.addEventListener('change', () => {
    const file = inpImagen.files[0];
    if (!file) { imagenDataUrl = null; render(); return; }
    const reader = new FileReader();
    reader.onload = e => { imagenDataUrl = e.target.result; render(); };
    reader.readAsDataURL(file);
  });

  inpPrecioDiseno.addEventListener('input', () => { inpPrecioDiseno.dataset.tocado = '1'; });

  chkCompartir.addEventListener('change', () => {
    camposCompartir.classList.toggle('visible', chkCompartir.checked);
  });

  function datosPrenda() {
    return {
      tipoPrenda: selTipo.value,
      colorNombre: colorSeleccionado,
      colorHex: ARK.COLORES[colorSeleccionado],
      talla: selTalla.value,
      mensaje: inpMensaje.value.trim(),
      imagenDataUrl,
      precioUnitario: precioActual(),
      cantidad: Math.max(1, parseInt(inpCantidad.value, 10) || 1)
    };
  }

  document.getElementById('btnAgregarCarritoPers').addEventListener('click', () => {
    const d = datosPrenda();
    ARK.addToCart({
      tipo: 'personalizado',
      nombre: `${capitaliza(d.tipoPrenda)} personalizado`,
      color: d.colorNombre,
      colorHex: d.colorHex,
      tipoPrenda: d.tipoPrenda,
      talla: d.talla,
      mensaje: d.mensaje,
      imagenDataUrl: d.imagenDataUrl,
      precioUnitario: d.precioUnitario,
      cantidad: d.cantidad
    });
    ARK.toast('Tu diseño personalizado se agregó al carrito');
  });

  document.getElementById('btnPublicarDiseno').addEventListener('click', () => {
    if (!ARK.currentUser()) {
      ARK.toast('Inicia sesión para publicar tu diseño', 'error');
      location.href = 'login.html?next=personalizar.html';
      return;
    }
    const nombre = inpNombreDiseno.value.trim();
    const precio = parseFloat(inpPrecioDiseno.value);
    if (!nombre) { ARK.toast('Ponle un nombre a tu diseño', 'error'); return; }
    if (!precio || precio <= 0) { ARK.toast('Ingresa un precio de venta válido', 'error'); return; }

    const d = datosPrenda();
    const user = ARK.currentUser();
    ARK.publishDesign({
      autorId: user.id,
      autorNombre: user.nombre,
      nombre,
      tipoPrenda: d.tipoPrenda,
      colorNombre: d.colorNombre,
      colorHex: d.colorHex,
      talla: d.talla,
      mensaje: d.mensaje,
      imagenDataUrl: d.imagenDataUrl,
      precio,
      comision: 0.15
    });
    ARK.toast('¡Tu diseño fue publicado en la comunidad!');
    chkCompartir.checked = false;
    camposCompartir.classList.remove('visible');
  });

  function capitaliza(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  render();
});
