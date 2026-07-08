document.addEventListener('DOMContentLoaded', () => {
  ARK.mountLayout('inicio');

  const abrigos = [...ARK.getProductsByCategoria('abrigo'), ...ARK.getProductsByCategoria('hoodie')].slice(0, 4);
  const tshirts = ARK.getProductsByCategoria('tshirt').slice(0, 4);

  ARK.renderCatalog(document.getElementById('catalogoAbrigosHome'), abrigos);
  ARK.renderCatalog(document.getElementById('catalogoTshirtsHome'), tshirts);
});
