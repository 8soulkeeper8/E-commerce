const products = [
  { id: 1, name: 'Stay Curious', price: 790, category: 'mood', color: 'sun', symbol: 'stay<br>curious', description: 'Для тех, кто всегда задаёт лишние вопросы.' },
  { id: 2, name: 'Good Energy', price: 690, category: 'mood', color: 'violet', symbol: '✦', description: 'Немного хорошей энергии на каждый день.' },
  { id: 3, name: 'Wild Soul', price: 850, category: 'nature', color: 'green', symbol: 'wild<br>soul', description: 'Дикая душа не нуждается в объяснениях.' },
  { id: 4, name: 'Blue Hour', price: 720, category: 'mood', color: 'blue', symbol: 'blue<br>hour', description: 'Тот самый час, когда всё становится тише.' },
  { id: 5, name: 'Lucky Star', price: 620, category: 'symbols', color: 'cream', symbol: '★', description: 'Носи свою удачу ближе к сердцу.' },
  { id: 6, name: 'Eye See You', price: 780, category: 'symbols', color: 'pink', symbol: '◉', description: 'Символ внимательности и внутреннего фокуса.' },
  { id: 7, name: 'Mushroom Club', price: 740, category: 'nature', color: 'red', symbol: '♣', description: 'Для участников клуба любителей лесных прогулок.' },
  { id: 8, name: 'No Bad Days', price: 650, category: 'mood', color: 'orange', symbol: 'no bad<br>days', description: 'Напоминание, которое всегда кстати.' }
];

const state = { cart: {}, favorites: new Set(), category: 'all', search: '' };
let viewTransitionTimer;
const $ = (selector) => document.querySelector(selector);
const money = (value) => `${value.toLocaleString('ru-RU')} ₽`;

function productArt(product, compact = false) {
  return `<div class="product-art art-${product.color} ${compact ? 'compact' : ''}"><span>${product.symbol}</span><i></i></div>`;
}

function productCard(product) {
  const isFavorite = state.favorites.has(product.id);
  const quantity = state.cart[product.id] || 0;
  const cartControl = quantity
    ? `<div class="product-quantity" aria-label="Количество товара ${product.name}"><button data-action="decrease" data-id="${product.id}" aria-label="Убрать один ${product.name}">−</button><span>${quantity}</span><button data-action="increase" data-id="${product.id}" aria-label="Добавить ещё один ${product.name}">+</button></div>`
    : `<button class="add-button" data-action="add" data-id="${product.id}" aria-label="Добавить ${product.name} в корзину"><ion-icon name="add-outline"></ion-icon></button>`;
  return `<article class="product-card" data-product="${product.id}">${productArt(product)}<div class="product-info"><div><h3>${product.name}</h3><p>${product.description}</p></div><button class="favorite-button ${isFavorite ? 'is-favorite' : ''}" data-action="favorite" data-id="${product.id}" aria-label="${isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}"><ion-icon name="${isFavorite ? 'heart' : 'heart-outline'}"></ion-icon></button></div><div class="product-footer"><strong>${money(product.price)}</strong>${cartControl}</div></article>`;
}

function renderProducts() {
  const filtered = products.filter((product) => {
    const categoryMatch = state.category === 'all' || product.category === state.category;
    const searchMatch = `${product.name} ${product.description}`.toLowerCase().includes(state.search.toLowerCase());
    return categoryMatch && searchMatch;
  });
  $('#featuredProducts').innerHTML = products.slice(0, 4).map(productCard).join('');
  $('#catalogProducts').innerHTML = filtered.map(productCard).join('');
  $('#catalogProducts').classList.remove('is-filtering');
  requestAnimationFrame(() => $('#catalogProducts').classList.add('is-filtering'));
  $('#catalogEmpty').hidden = filtered.length > 0;

  const favorites = products.filter((product) => state.favorites.has(product.id));
  $('#favoriteProducts').innerHTML = favorites.map(productCard).join('');
  $('#favoriteEmpty').hidden = favorites.length > 0;
  $('#favoriteCount').textContent = favorites.length;
  $('#favoriteCount').hidden = favorites.length === 0;
}

function renderCart() {
  const entries = Object.entries(state.cart).map(([id, quantity]) => ({ product: products.find((item) => item.id === Number(id)), quantity })).filter((entry) => entry.product);
  const count = entries.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = entries.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  $('#cartCount').textContent = count;
  $('#topCartCount').textContent = count;
  $('#cartCount').hidden = count === 0;
  $('#topCartCount').hidden = count === 0;
  $('#cartSubtitle').textContent = count ? `${count} ${count === 1 ? 'товар' : count < 5 ? 'товара' : 'товаров'} в корзине.` : 'Проверьте заказ перед оформлением.';

  if (!entries.length) {
    $('#cartItems').innerHTML = `<div class="cart-empty"><ion-icon name="bag-handle-outline"></ion-icon><h2>Корзина пуста</h2><p>Добавьте несколько патчей — они уже ждут свою вещь.</p><button class="primary-button" data-view="catalog">Перейти в каталог <ion-icon name="arrow-forward-outline"></ion-icon></button></div>`;
    $('#orderSummary').innerHTML = '';
    return;
  }
  $('#cartItems').innerHTML = entries.map(({ product, quantity }) => `<div class="cart-item">${productArt(product, true)}<div class="cart-item-copy"><h3>${product.name}</h3><p>${money(product.price)}</p><div class="quantity"><button data-action="decrease" data-id="${product.id}" aria-label="Уменьшить количество">−</button><span>${quantity}</span><button data-action="increase" data-id="${product.id}" aria-label="Увеличить количество">+</button></div></div><button class="remove-button" data-action="remove" data-id="${product.id}" aria-label="Удалить товар"><ion-icon name="trash-outline"></ion-icon></button></div>`).join('');
  $('#orderSummary').innerHTML = `<p class="eyebrow">итого</p><div class="summary-row"><span>Товары</span><strong>${money(subtotal)}</strong></div><div class="summary-row"><span>Доставка</span><strong>${subtotal >= 3000 ? 'Бесплатно' : money(290)}</strong></div><div class="summary-total"><span>Всего</span><strong>${money(subtotal >= 3000 ? subtotal : subtotal + 290)}</strong></div><button class="primary-button checkout-button" id="checkoutButton">Оформить заказ <ion-icon name="arrow-forward-outline"></ion-icon></button><p class="secure-note"><ion-icon name="shield-checkmark-outline"></ion-icon> Демо-оформление без оплаты</p>`;
}

function updateViews(view) {
  const validView = ['home', 'catalog', 'favorites', 'cart'].includes(view) ? view : 'home';
  const currentView = document.querySelector('.view.active-view');
  const nextView = document.querySelector(`[data-section="${validView}"]`);
  const shouldAnimate = currentView && nextView && currentView !== nextView && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  clearTimeout(viewTransitionTimer);

  if (shouldAnimate) {
    currentView.classList.add('view-leaving');
    viewTransitionTimer = setTimeout(() => {
      document.querySelectorAll('.view').forEach((section) => {
        section.hidden = section !== nextView;
        section.classList.toggle('active-view', section === nextView);
        section.classList.remove('view-leaving');
      });
      nextView.classList.add('view-entering');
      requestAnimationFrame(() => nextView.classList.add('view-entered'));
      viewTransitionTimer = setTimeout(() => nextView.classList.remove('view-entering', 'view-entered'), 430);
    }, 180);
  } else {
    document.querySelectorAll('.view').forEach((section) => {
      section.hidden = section !== nextView;
      section.classList.toggle('active-view', section === nextView);
      section.classList.remove('view-leaving', 'view-entering', 'view-entered');
    });
  }

  document.querySelectorAll('.nav-link').forEach((link) => link.classList.toggle('active', link.dataset.view === validView));
  $('#pageLabel').textContent = { home: 'Витрина', catalog: 'Каталог', favorites: 'Избранное', cart: 'Корзина' }[validView];
  history.replaceState(null, '', `#${validView}`);
  $('#sidebar').classList.remove('mobile-open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (validView === 'cart') renderCart();
}

function showToast(message) {
  $('#toast span').textContent = message;
  $('#toast').classList.add('visible');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => $('#toast').classList.remove('visible'), 2600);
}

function addToCart(id) { state.cart[id] = (state.cart[id] || 0) + 1; renderProducts(); renderCart(); showToast('Патч добавлен в корзину'); }
function toggleFavorite(id) { state.favorites.has(id) ? state.favorites.delete(id) : state.favorites.add(id); renderProducts(); showToast(state.favorites.has(id) ? 'Добавлено в избранное' : 'Удалено из избранного'); }

function handleAction(action, id) {
  id = Number(id);
  if (action === 'add') addToCart(id);
  if (action === 'favorite') toggleFavorite(id);
  if (action === 'increase') addToCart(id);
  if (action === 'decrease') { state.cart[id] = Math.max(0, (state.cart[id] || 0) - 1); if (!state.cart[id]) delete state.cart[id]; renderProducts(); renderCart(); }
  if (action === 'remove') { delete state.cart[id]; renderProducts(); renderCart(); showToast('Товар удалён из корзины'); }
}

document.addEventListener('click', (event) => {
  const viewTrigger = event.target.closest('[data-view]');
  if (viewTrigger) { event.preventDefault(); updateViews(viewTrigger.dataset.view); return; }
  const action = event.target.closest('[data-action]');
  if (action) { handleAction(action.dataset.action, action.dataset.id); return; }
  if (event.target.closest('#checkoutButton')) { $('#checkoutModal').hidden = false; document.body.classList.add('modal-open'); $('#checkoutModal input').focus(); }
  if (event.target.closest('#modalClose') || event.target === $('#checkoutModal')) { $('#checkoutModal').hidden = true; document.body.classList.remove('modal-open'); }
  const category = event.target.closest('[data-category]');
  if (category) { document.querySelectorAll('.category-tab').forEach((tab) => tab.classList.remove('active')); category.classList.add('active'); state.category = category.dataset.category; renderProducts(); }
});

$('#searchInput').addEventListener('input', (event) => { state.search = event.target.value; renderProducts(); });
$('#sidebarToggle').addEventListener('click', () => { const sidebar = $('#sidebar'); sidebar.classList.toggle('collapsed'); $('#sidebarToggle').setAttribute('aria-expanded', String(!sidebar.classList.contains('collapsed'))); });
$('#mobileMenu').addEventListener('click', () => $('#sidebar').classList.toggle('mobile-open'));
$('.theme-row').addEventListener('click', () => { document.body.classList.toggle('dark'); $('#themeSwitch').setAttribute('aria-pressed', String(document.body.classList.contains('dark'))); });
$('#checkoutForm').addEventListener('submit', (event) => { event.preventDefault(); $('#checkoutModal').hidden = true; document.body.classList.remove('modal-open'); state.cart = {}; renderCart(); updateViews('home'); showToast('Заказ принят — спасибо!'); event.target.reset(); });
window.addEventListener('hashchange', () => updateViews(location.hash.slice(1) || 'home'));

renderProducts();
renderCart();
updateViews(location.hash.slice(1) || 'home');
