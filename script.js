const products = [
  {
    id: 1,
    name: 'Velocity Runner',
    type: 'Running',
    category: 'men',
    price: 148,
    color: 'linear-gradient(135deg, #d9f5ff 0%, #b6d8ff 48%, #bad7ff 100%)',
  },
  {
    id: 2,
    name: 'Drift Form',
    type: 'Training',
    category: 'women',
    price: 126,
    color: 'linear-gradient(135deg, #f4d8f7 0%, #d8c4ff 42%, #f0c4d8 100%)',
  },
  {
    id: 3,
    name: 'Summit Sling',
    type: 'Accessories',
    category: 'accessories',
    price: 68,
    color: 'linear-gradient(135deg, #d6f7c4 0%, #b5e2d6 48%, #d1f9ff 100%)',
  },
  {
    id: 4,
    name: 'Coast Tote',
    type: 'Travel',
    category: 'women',
    price: 92,
    color: 'linear-gradient(135deg, #ffe9b8 0%, #ffcf8a 40%, #ffd7d0 100%)',
  },
  {
    id: 5,
    name: 'North Pack',
    type: 'Essentials',
    category: 'men',
    price: 132,
    color: 'linear-gradient(135deg, #cedcff 0%, #9eb8ff 46%, #d4d4ff 100%)',
  },
  {
    id: 6,
    name: 'Apex Cap',
    type: 'Accessories',
    category: 'accessories',
    price: 38,
    color: 'linear-gradient(135deg, #dadde5 0%, #9bb0c8 40%, #d8e3ee 100%)',
  },
  {
    id: 7,
    name: 'Core Zip',
    type: 'Layering',
    category: 'men',
    price: 114,
    color: 'linear-gradient(135deg, #e5d4ff 0%, #cab8ff 40%, #b9d3ff 100%)',
  },
  {
    id: 8,
    name: 'Harbor Set',
    type: 'Essentials',
    category: 'women',
    price: 154,
    color: 'linear-gradient(135deg, #ffd9d9 0%, #ffc0ae 32%, #f7e2d7 100%)',
  },
];

const productGrid = document.querySelector('#product-grid');
const cartItems = document.querySelector('#cart-items');
const cartCount = document.querySelector('#cart-count');
const subtotalEl = document.querySelector('#subtotal');
const filterButtons = document.querySelectorAll('.filter');

let currentFilter = 'all';
let searchTerm = '';
let cart = [];
try { cart = JSON.parse(localStorage.getItem('shotoshop-cart') || '[]').filter(i => products.some(p => p.id === i.id)); } catch { cart = []; }
const cartPanel = document.querySelector('#cart-panel');
const cartBtn = document.querySelector('#cart-btn');
const searchBar = document.querySelector('#search-bar');
const searchInput = document.querySelector('#search-input');

function formatPrice(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function renderProducts() {
  const items = products.filter((product) =>
    (currentFilter === 'all' || product.category === currentFilter) &&
    product.name.toLowerCase().includes(searchTerm));

  productGrid.innerHTML = items
    .map(
      (product) => `
        <article class="product-item" data-category="${product.category}">
          <button class="product-art" data-view="${product.id}" style="background: ${product.color};" aria-label="View ${product.name}"></button>
          <div class="product-details">
            <div class="product-row">
              <h3 class="product-name">${product.name}</h3>
              <strong class="price-tag">${formatPrice(product.price)}</strong>
            </div>
            <p class="product-type">${product.type}</p>
            <div class="product-bottom">
              <span>New drop</span>
              <button class="add-btn" data-id="${product.id}" type="button">Add</button>
            </div>
          </div>
        </article>
      `
    )
    .join('') || '<p class="empty-state">No products match your search.</p>';
}

function saveCart(){ localStorage.setItem('shotoshop-cart', JSON.stringify(cart)); }
function setCartOpen(open){ cartPanel.hidden=!open; cartBtn.setAttribute('aria-expanded', String(open)); }
function updateCart() {
  if (!cart.length) {
    cartItems.innerHTML = '<p class="empty-state">Your cart is empty.</p>';
    cartCount.textContent = '0';
    subtotalEl.textContent = '$0.00';
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  cartCount.textContent = String(cart.reduce((n,i)=>n+i.qty,0));
  subtotalEl.textContent = formatPrice(subtotal);

  cartItems.innerHTML = cart
    .map(
      (item) => `
        <div class="cart-item">
          <div class="cart-thumb" style="background: ${item.color};"></div>
          <div>
            <h4>${item.name}</h4>
            <p><button class="qty-btn" data-dec="${item.id}" aria-label="Decrease quantity">−</button> ${item.qty} <button class="qty-btn" data-inc="${item.id}" aria-label="Increase quantity">+</button> <button class="remove-btn" data-remove="${item.id}">Remove</button></p>
          </div>
          <strong>${formatPrice(item.price * item.qty)}</strong>
        </div>
      `
    )
    .join('');
}

function addToCart(id) {
  const product = products.find((item) => item.id === Number(id));
  if (!product) return;
  const existing = cart.find((item) => item.id === product.id);
  if (existing) existing.qty += 1; else cart.push({ ...product, qty: 1 });
  saveCart(); updateCart(); setCartOpen(true);
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((btn) => btn.classList.toggle('active', btn === button));
    renderProducts();
  });
});

productGrid.addEventListener('click', (event) => {
  const addButton = event.target.closest('.add-btn');
  if (!addButton) return;
  addToCart(addButton.dataset.id);
});

cart.forEach(i => { i.qty = i.qty || 1; });
renderProducts();
updateCart();

cartBtn.addEventListener('click', () => setCartOpen(cartPanel.hidden));
document.querySelector('#close-cart').addEventListener('click', () => setCartOpen(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setCartOpen(false); });
cartItems.addEventListener('click', (e) => {
  const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]'), rem = e.target.closest('[data-remove]');
  const id = Number((inc||dec||rem)?.dataset.inc || (inc||dec||rem)?.dataset.dec || (inc||dec||rem)?.dataset.remove);
  if (!id) return;
  const item = cart.find(i => i.id === id);
  if (inc && item) item.qty += 1;
  if (dec && item) item.qty -= 1;
  if (rem || (item && item.qty < 1)) cart = cart.filter(i => i.id !== id);
  saveCart(); updateCart();
});
document.querySelector('#checkout-btn').addEventListener('click', () => {
  document.querySelector('#checkout-note').textContent = cart.length ? 'Demo storefront — checkout is not connected yet.' : 'Your cart is empty.';
});
document.querySelector('#search-btn').addEventListener('click', (e) => {
  searchBar.hidden = !searchBar.hidden;
  e.currentTarget.setAttribute('aria-expanded', String(!searchBar.hidden));
  if (!searchBar.hidden) searchInput.focus();
});
searchInput.addEventListener('input', () => { searchTerm = searchInput.value.trim().toLowerCase(); renderProducts(); });
document.querySelectorAll('[data-nav-filter]').forEach(link => link.addEventListener('click', () => {
  currentFilter = link.dataset.navFilter;
  filterButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.filter === currentFilter));
  renderProducts();
}));

const quickView = document.querySelector('#quick-view');
let quickViewId = null;
productGrid.addEventListener('click', (e) => {
  const view = e.target.closest('[data-view]'); if (!view) return;
  const p = products.find(i => i.id === Number(view.dataset.view)); if (!p) return;
  quickViewId = p.id;
  document.querySelector('#qv-art').style.background = p.color;
  document.querySelector('#qv-type').textContent = p.type;
  document.querySelector('#qv-name').textContent = p.name;
  document.querySelector('#qv-price').textContent = formatPrice(p.price);
  quickView.showModal();
});
document.querySelector('#qv-close').addEventListener('click', () => quickView.close());
document.querySelector('#qv-add').addEventListener('click', () => { if (quickViewId) addToCart(quickViewId); quickView.close(); });
quickView.addEventListener('click', (e) => { if (e.target === quickView) quickView.close(); });

const zhMap = {
  'New':'新品','Men':'男士','Women':'女士','Accessories':'配件','Journal':'故事','Cart':'购物车',
  'Move with confidence':'自信出行','Built for motion. Styled for everyday life.':'为运动而生，为日常而型。',
  'Discover premium essentials for training, travel, and everything in between.':'探索训练、旅行与日常所需的高品质单品。',
  'Shop collection':'选购系列','Our story':'我们的故事','happy customers':'满意顾客','average rating':'平均评分','dispatch time':'发货时间',
  'Best seller':'热卖','Free shipping':'免运费','on orders over $120':'订单满 $120','Easy returns':'轻松退货','within 30 days':'30 天内',
  'Secure checkout':'安全结账','with encrypted payment':'加密支付','Curated picks':'精选推荐','Featured essentials':'精选单品',
  'All':'全部','Why ShotoShop':'为什么选 ShotoShop','Thoughtful design for real routines.':'为真实日常而设计。',
  'We design everyday products with premium comfort, durable materials, and a minimalist style that moves with you through work, training, and travel.':'我们以舒适、耐用与极简风格，陪你走过工作、训练与旅行。',
  'Explore more':'探索更多','Signature fabric':'招牌面料','Adaptive knit':'自适应针织','Breathable and flexible for all-day comfort.':'透气灵活，全天舒适。',
  'Member perk':'会员福利','10% off first order':'首单九折','Join the community and save on new arrivals.':'加入社区，新品立享优惠。',
  'Your bag':'购物袋','Your cart is empty.':'购物车是空的。','Subtotal':'小计','Checkout':'结账',
  'Shipping':'配送','Returns':'退货','Support':'支持','Add':'加入','New drop':'新品','Remove':'移除',
  'Add to bag':'加入购物袋','Premium comfort, durable materials, and a minimalist style made for work, training, and travel.':'舒适、耐用、极简，为工作、训练与旅行而作。',
  'No products match your search.':'没有符合搜索的商品。','Demo storefront — checkout is not connected yet.':'演示商店——尚未接入支付。'
};
let lang = localStorage.getItem('shotoshop-lang') || 'en';
function applyLang() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.querySelector('#lang-btn').textContent = lang === 'zh' ? 'EN' : '中文';
  document.querySelectorAll('body *:not(script):not(style)').forEach(el => {
    if (el.children.length) return;
    const original = el.dataset.enText || el.textContent.trim();
    if (zhMap[original]) { el.dataset.enText = original; el.textContent = lang === 'zh' ? zhMap[original] : original; }
  });
  const input = document.querySelector('#search-input');
  if (input) input.placeholder = lang === 'zh' ? '搜索商品…' : 'Search products…';
}
document.querySelector('#lang-btn').addEventListener('click', () => {
  lang = lang === 'zh' ? 'en' : 'zh';
  localStorage.setItem('shotoshop-lang', lang);
  renderProducts(); updateCart(); applyLang();
});
applyLang();
