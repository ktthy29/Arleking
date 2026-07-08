/* ============================================================
   ARLEKING — core.js
   Capa de datos y utilidades compartidas por todo el sitio.
   Usa localStorage como "backend" simulado (no requiere servidor).
   ============================================================ */

const ARK = (() => {

  const KEYS = {
    USERS: 'ark_users',
    SESSION: 'ark_session',
    CART: 'ark_cart',
    DESIGNS: 'ark_designs',
    ORDERS: 'ark_orders',
    SEEDED: 'ark_seeded_v1'
  };

  /* ---------- utilidades ---------- */

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function money(n) {
    return `$${Number(n).toFixed(2)}`;
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      console.error('Error leyendo', key, e);
      return fallback;
    }
  }

  function writeJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function escapeHTML(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ---------- catálogo de productos (prediseñados) ---------- */

  const PRODUCTS = [
    { id: 'abrigo-clasico', categoria: 'abrigo', nombre: 'Abrigo Clásico', precio: 35,
      imagen: 'img/Abrigo1.jpg',
      descripcion: 'Abrigo de corte clásico, tejido grueso y forro suave. Ideal para el día a día.',
      colores: ['Negro', 'Gris', 'Beige'], tallas: ['S', 'M', 'L', 'XL'] },
    { id: 'abrigo-beige', categoria: 'abrigo', nombre: 'Abrigo Beige', precio: 42,
      imagen: 'img/Abrigo2.jpg',
      descripcion: 'Abrigo color beige con acabado premium y botonadura doble.',
      colores: ['Beige', 'Camel'], tallas: ['S', 'M', 'L', 'XL'] },
    { id: 'abrigo-negro', categoria: 'abrigo', nombre: 'Abrigo Negro', precio: 39,
      imagen: 'img/Abrigo3.jpg',
      descripcion: 'Abrigo negro elegante, perfecto para combinar con cualquier outfit.',
      colores: ['Negro'], tallas: ['S', 'M', 'L', 'XL'] },
    { id: 'hoodie-preppy', categoria: 'hoodie', nombre: 'Hoodie Preppy', precio: 39,
      imagen: 'img/hoodie.jpg',
      descripcion: 'Hoodie estilo preppy y colegial, algodón perchado, capucha ajustable.',
      colores: ['Verde', 'Gris', 'Negro'], tallas: ['XS', 'S', 'M', 'L', 'XL'] },
    { id: 'tshirt-1', categoria: 'tshirt', nombre: 'T-Shirt Essential Roja', precio: 18,
      imagen: 'img/T-shirt1.jpg',
      descripcion: 'Camiseta unisex de algodón premium, corte regular.',
      colores: ['Rojo', 'Negro', 'Blanco'], tallas: ['XS', 'S', 'M', 'L', 'XL'] },
    { id: 'tshirt-2', categoria: 'tshirt', nombre: 'T-Shirt Essential Beige', precio: 18,
      imagen: 'img/T-shirt2.jpg',
      descripcion: 'Camiseta unisex de algodón premium, tono beige.',
      colores: ['Beige', 'Blanco'], tallas: ['XS', 'S', 'M', 'L', 'XL'] },
    { id: 'tshirt-3', categoria: 'tshirt', nombre: 'T-Shirt Essential Negra', precio: 18,
      imagen: 'img/T-shirt3.jpg',
      descripcion: 'Camiseta unisex de algodón premium, color negro.',
      colores: ['Negro', 'Gris'], tallas: ['XS', 'S', 'M', 'L', 'XL'] },
  ];

  function getProduct(id) {
    return PRODUCTS.find(p => p.id === id) || null;
  }

  function getProductsByCategoria(categoria) {
    return PRODUCTS.filter(p => p.categoria === categoria);
  }

  /* ---------- colores para personalizador ---------- */

  const COLORES = {
    'Negro': '#1c1c1c',
    'Blanco': '#f5f5f5',
    'Gris': '#9a9a9a',
    'Beige': '#d8c3a5',
    'Verde': '#6fae74',
    'Azul': '#3a5a8c',
    'Rojo': '#b8433c'
  };

  const PRECIOS_BASE = { hoodie: 28, sweater: 26, crewneck: 24, tshirt: 18 };

  /* ---------- semillas (datos de ejemplo la primera vez) ---------- */

  function seedIfNeeded() {
    if (readJSON(KEYS.SEEDED, false)) return;

    // Usuario demo diseñador
    const users = getUsers();
    if (!users.find(u => u.email === 'demo@arleking.com')) {
      users.push({
        id: uid('user'),
        nombre: 'Valentina Ríos',
        email: 'demo@arleking.com',
        password: 'demo1234',
        fecha: new Date().toISOString()
      });
      writeJSON(KEYS.USERS, users);
    }
    const demoUser = getUsers().find(u => u.email === 'demo@arleking.com');

    // Diseños de comunidad de ejemplo
    const designs = getDesigns();
    if (designs.length === 0) {
      writeJSON(KEYS.DESIGNS, [
        {
          id: uid('design'),
          autorId: demoUser.id,
          autorNombre: demoUser.nombre,
          nombre: 'Hoodie "Buenas Noches"',
          tipoPrenda: 'hoodie',
          colorNombre: 'Gris',
          colorHex: COLORES['Gris'],
          talla: 'M',
          mensaje: 'buenas noches',
          imagenDataUrl: null,
          precio: 32,
          comision: 0.15,
          ventas: 4,
          comentarios: [
            { nombre: 'Camila', texto: 'Me encantó la frase, quedó genial.', fecha: '2026-06-02' }
          ]
        },
        {
          id: uid('design'),
          autorId: demoUser.id,
          autorNombre: demoUser.nombre,
          nombre: 'Crewneck "Panamá 507"',
          tipoPrenda: 'crewneck',
          colorNombre: 'Beige',
          colorHex: COLORES['Beige'],
          talla: 'L',
          mensaje: '507',
          imagenDataUrl: null,
          precio: 27,
          comision: 0.15,
          ventas: 9,
          comentarios: []
        }
      ]);
    }

    writeJSON(KEYS.SEEDED, true);
  }

  /* ---------- usuarios / sesión ---------- */

  function getUsers() { return readJSON(KEYS.USERS, []); }
  function setUsers(list) { writeJSON(KEYS.USERS, list); }

  function getSession() { return readJSON(KEYS.SESSION, null); }
  function setSession(userId) { writeJSON(KEYS.SESSION, { userId }); }
  function clearSession() { localStorage.removeItem(KEYS.SESSION); }

  function currentUser() {
    const s = getSession();
    if (!s) return null;
    return getUsers().find(u => u.id === s.userId) || null;
  }

  function register(nombre, email, password) {
    const users = getUsers();
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: 'Ya existe una cuenta con ese correo.' };
    }
    const user = { id: uid('user'), nombre, email, password, fecha: new Date().toISOString() };
    users.push(user);
    setUsers(users);
    setSession(user.id);
    return { ok: true, user };
  }

  function login(email, password) {
    const user = getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return { ok: false, error: 'No existe una cuenta con ese correo.' };
    if (user.password !== password) return { ok: false, error: 'Contraseña incorrecta.' };
    setSession(user.id);
    return { ok: true, user };
  }

  function logout() {
    clearSession();
  }

  /* ---------- carrito ---------- */

  function getCart() { return readJSON(KEYS.CART, []); }
  function setCart(list) { writeJSON(KEYS.CART, list); }

  function addToCart(item) {
    const cart = getCart();
    item.cartId = uid('cart');
    item.cantidad = item.cantidad || 1;
    cart.push(item);
    setCart(cart);
    updateCartBadge();
    return item;
  }

  function removeFromCart(cartId) {
    setCart(getCart().filter(i => i.cartId !== cartId));
    updateCartBadge();
  }

  function updateCartQty(cartId, cantidad) {
    const cart = getCart();
    const item = cart.find(i => i.cartId === cartId);
    if (item) item.cantidad = Math.max(1, cantidad);
    setCart(cart);
    updateCartBadge();
  }

  function cartTotal() {
    return getCart().reduce((sum, i) => sum + i.precioUnitario * i.cantidad, 0);
  }

  function cartCount() {
    return getCart().reduce((sum, i) => sum + i.cantidad, 0);
  }

  function clearCart() { setCart([]); updateCartBadge(); }

  function updateCartBadge() {
    document.querySelectorAll('[data-cart-badge]').forEach(el => {
      const n = cartCount();
      el.textContent = n;
      el.style.display = n > 0 ? 'flex' : 'none';
    });
  }

  /* ---------- diseños de comunidad ---------- */

  function getDesigns() { return readJSON(KEYS.DESIGNS, []); }
  function setDesigns(list) { writeJSON(KEYS.DESIGNS, list); }

  function publishDesign(design) {
    const designs = getDesigns();
    design.id = uid('design');
    design.ventas = 0;
    design.comentarios = [];
    designs.unshift(design);
    setDesigns(designs);
    return design;
  }

  function addComment(designId, nombre, texto) {
    const designs = getDesigns();
    const d = designs.find(x => x.id === designId);
    if (!d) return;
    d.comentarios.push({ nombre, texto, fecha: new Date().toLocaleDateString('es-PA') });
    setDesigns(designs);
  }

  /* ---------- pedidos ---------- */

  function getOrders() { return readJSON(KEYS.ORDERS, []); }
  function setOrders(list) { writeJSON(KEYS.ORDERS, list); }

  function createOrder(order) {
    const orders = getOrders();
    order.id = uid('order');
    order.fecha = new Date().toISOString();
    order.estado = 'Confirmado';
    orders.unshift(order);
    setOrders(orders);

    // Procesar comisiones de diseños comprados
    const designs = getDesigns();
    const users = getUsers();
    order.items.forEach(item => {
      if (item.tipo === 'comunidad' && item.disenoId) {
        const d = designs.find(x => x.id === item.disenoId);
        if (d) {
          d.ventas = (d.ventas || 0) + item.cantidad;
          const ganancia = item.precioUnitario * item.cantidad * (d.comision || 0.15);
          const autor = users.find(u => u.id === d.autorId);
          if (autor) {
            autor.ganancias = (autor.ganancias || 0) + ganancia;
          }
        }
      }
    });
    setDesigns(designs);
    setUsers(users);

    return order;
  }

  /* ---------- generación visual de prendas (SVG) ---------- */

  function garmentSVG(tipo, colorHex) {
    const stroke = '#00000022';
    const shapes = {
      tshirt: `
        <path d="M95 40 L130 20 L150 35 L170 20 L205 40 L230 70 L205 90 L190 78 L190 260 L110 260 L110 78 L95 90 L70 70 Z"
              fill="${colorHex}" stroke="${stroke}" stroke-width="3"/>
        <path d="M130 20 Q150 45 170 20" fill="none" stroke="${stroke}" stroke-width="3"/>
      `,
      hoodie: `
        <path d="M150 15 C120 15 105 40 108 60 L70 75 L95 105 L110 95 L110 260 L190 260 L190 95 L205 105 L230 75 L192 60 C195 40 180 15 150 15 Z"
              fill="${colorHex}" stroke="${stroke}" stroke-width="3"/>
        <path d="M120 30 Q150 70 180 30" fill="none" stroke="${stroke}" stroke-width="3"/>
        <rect x="120" y="190" width="60" height="35" rx="10" fill="#00000014" stroke="${stroke}" stroke-width="2"/>
      `,
      sweater: `
        <path d="M100 45 L130 22 L150 34 L170 22 L200 45 L225 80 L200 98 L188 85 L188 260 L112 260 L112 85 L100 98 L75 80 Z"
              fill="${colorHex}" stroke="${stroke}" stroke-width="3"/>
        <path d="M130 22 Q150 42 170 22" fill="none" stroke="${stroke}" stroke-width="3"/>
        <path d="M112 250 h76 M75 84 l10 -4 M225 84 l-10 -4" fill="none" stroke="${stroke}" stroke-width="3"/>
      `,
      crewneck: `
        <path d="M100 42 L128 20 L150 30 L172 20 L200 42 L222 78 L198 96 L188 84 L188 260 L112 260 L112 84 L102 96 L78 78 Z"
              fill="${colorHex}" stroke="${stroke}" stroke-width="3"/>
        <ellipse cx="150" cy="34" rx="24" ry="9" fill="none" stroke="${stroke}" stroke-width="4"/>
      `
    };
    const body = shapes[tipo] || shapes.tshirt;
    return `<svg viewBox="0 0 300 280" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">${body}</svg>`;
  }

  /* ---------- render de tarjetas de producto (reutilizable) ---------- */

  function productCardHTML(p) {
    return `
      <div class="producto-card">
        <a href="producto.html?id=${encodeURIComponent(p.id)}" style="text-decoration:none;color:inherit;">
          <img src="${p.imagen}" alt="${escapeHTML(p.nombre)}">
          <h3>${escapeHTML(p.nombre)}</h3>
        </a>
        <p class="precio">${money(p.precio)}</p>
        <div class="buttons">
          <a href="producto.html?id=${encodeURIComponent(p.id)}" class="btn" style="text-decoration:none;">Comprar</a>
          <button data-quick-add="${p.id}">Agregar al carrito</button>
        </div>
      </div>`;
  }

  function renderCatalog(containerEl, products) {
    if (!containerEl) return;
    containerEl.innerHTML = products.map(productCardHTML).join('');
    containerEl.querySelectorAll('[data-quick-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = getProduct(btn.dataset.quickAdd);
        if (!p) return;
        addToCart({
          tipo: 'catalogo',
          productId: p.id,
          nombre: p.nombre,
          imagen: p.imagen,
          color: p.colores[0],
          talla: p.tallas[Math.min(1, p.tallas.length - 1)],
          precioUnitario: p.precio,
          cantidad: 1
        });
        toast(`${p.nombre} agregado al carrito`);
      });
    });
  }

  /* ---------- header / footer dinámicos ---------- */

  function headerHTML(active) {
    const user = currentUser();
    const link = (href, label, key) =>
      `<a href="${href}" class="${active === key ? 'activo' : ''}">${label}</a>`;

    return `
    <header class="ark-header">
      <div class="ark-header-inner">
      <button class="ark-menu-toggle" aria-label="Abrir menú" id="menuToggle">
          <img src="img/menu.png" alt="Menú">
        </button>
        <a href="index.html" class="ark-brand">
          <img src="img/logo.png" alt="Arleking" class="ark-brand-logo">
        </a>

        <nav class="ark-nav" id="arkNav">
          ${link('index.html', 'Inicio', 'inicio')}
          ${link('personalizar.html', 'Personalizar', 'personalizar')}
          ${link('abrigos.html', 'Abrigos', 'abrigos')}
          ${link('tshirts.html', 'T-Shirts', 'tshirts')}
          ${link('comunidad.html', 'Comunidad', 'comunidad')}
        </nav>

        <div class="ark-header-actions">
          <a href="carrito.html" class="ark-cart-link" aria-label="Carrito">
            🛒
            <span class="ark-badge" data-cart-badge>0</span>
          </a>
          ${user
            ? `<a href="perfil.html" class="ark-profile-link" title="${escapeHTML(user.nombre)}">
                 <img src="img/perfil.png" alt="Perfil" class="ark-profile-icon">
               </a>`
            : `<a href="login.html" class="ark-profile-link" title="Iniciar sesión">
                 <img src="img/perfil.png" alt="Iniciar sesión" class="ark-profile-icon">
               </a>`
          }
        </div>
      </div>
    </header>`;
  }

  function footerHTML() {
    return `
    <footer class="ark-footer">
      <section class="footer">
        <div class="logof">
          <img src="img/logo-footer.png" alt="Logo">
        </div>

        <div class="derechos">
          <h2>Arleking</h2>
          <p>Elegancia • Estilo • Calidad</p>
          <p>© 2026 Todos los derechos reservados.</p>
        </div>

        <div class="contactos">
          <h2>Contáctanos</h2>
          <div class="telefono">
            <img src="img/phone.png" alt="Teléfono">
            <p>+507 6000-0000</p>
          </div>
          <div class="correo">
            <img src="img/mail.png" alt="Correo">
            <p>arleking@gmail.com</p>
          </div>
          <div class="logosc">
            <img src="img/instagram.png" alt="Instagram">
            <img src="img/facebook.png" alt="Facebook">
            <img src="img/tik-tok.png" alt="TikTok">
          </div>
        </div>
      </section>
    </footer>`;
  }

  function mountLayout(active) {
    seedIfNeeded();
    const headerEl = document.getElementById('site-header');
    const footerEl = document.getElementById('site-footer');
    if (headerEl) headerEl.innerHTML = headerHTML(active);
    if (footerEl) footerEl.innerHTML = footerHTML();
    updateCartBadge();

    const toggle = document.getElementById('menuToggle');
    const nav = document.getElementById('arkNav');
    if (toggle && nav) {
      toggle.addEventListener('click', () => nav.classList.toggle('abierto'));
    }
  }

  function requireLogin(redirectTo) {
    if (!currentUser()) {
      const next = encodeURIComponent(redirectTo || location.pathname.split('/').pop());
      location.href = `login.html?next=${next}`;
      return false;
    }
    return true;
  }

  function toast(msg, tipo = 'exito') {
    let box = document.getElementById('arkToast');
    if (!box) {
      box = document.createElement('div');
      box.id = 'arkToast';
      document.body.appendChild(box);
    }
    box.textContent = msg;
    box.className = `ark-toast ${tipo} visible`;
    clearTimeout(box._timer);
    box._timer = setTimeout(() => box.classList.remove('visible'), 2800);
  }

  return {
    KEYS, uid, money, escapeHTML,
    PRODUCTS, getProduct, getProductsByCategoria,
    COLORES, PRECIOS_BASE,
    getUsers, setUsers, getSession, setSession, clearSession, currentUser,
    register, login, logout,
    getCart, setCart, addToCart, removeFromCart, updateCartQty, cartTotal, cartCount, clearCart, updateCartBadge,
    productCardHTML, renderCatalog,
    getDesigns, setDesigns, publishDesign, addComment,
    getOrders, setOrders, createOrder,
    garmentSVG,
    mountLayout, requireLogin, toast,
    seedIfNeeded
  };
})();
