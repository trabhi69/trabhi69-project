// ── PRODUCT DATA ──
const products = [
  { id: 1,  name: 'Wireless Earbuds Pro',   category: 'electronics', emoji: '🎧', price: 129, oldPrice: 179, desc: 'Premium sound with noise cancellation.',    badge: 'Best Seller' },
  { id: 2,  name: 'Smart Watch Series X',   category: 'electronics', emoji: '💀', price: 249, oldPrice: 299, desc: 'Track fitness, notifications & more.',        badge: 'New' },
  { id: 3,  name: 'Silk Bomber Jacket',     category: 'fashion',     emoji: '🧥', price: 189, oldPrice: null, desc: 'Luxurious satin finish, relaxed fit.',       badge: null },
  { id: 4,  name: 'Leather Tote Bag',       category: 'fashion',     emoji: '👜', price: 149, oldPrice: 199, desc: 'Full-grain leather, timeless style.',         badge: 'Sale' },
  { id: 5,  name: 'Scented Candle Set',     category: 'home',        emoji: '🕯️', price: 49,  oldPrice: null, desc: 'Sandalwood & amber, 40h burn time.',         badge: null },
  { id: 6,  name: 'Ceramic Pour-Over',      category: 'home',        emoji: '☕', price: 79,  oldPrice: 99,  desc: 'Handcrafted ceramic, perfect brew.',          badge: 'Popular' },
  { id: 7,  name: 'Glow Serum Duo',         category: 'beauty',      emoji: '✨', price: 89,  oldPrice: null, desc: 'Vitamin C + Hyaluronic Acid blend.',          badge: 'New' },
  { id: 8,  name: 'Portable Speaker',       category: 'electronics', emoji: '🔊', price: 99,  oldPrice: 139, desc: '360° sound, 20h battery life.',               badge: 'Sale' },
  { id: 9,  name: 'Cashmere Scarf',         category: 'fashion',     emoji: '🧣', price: 119, oldPrice: null, desc: 'Pure cashmere, ultra-soft weave.',            badge: null },
  { id: 10, name: 'Face Mist Spray',        category: 'beauty',      emoji: '💧', price: 39,  oldPrice: null, desc: 'Rose water & green tea extract.',             badge: null },
  { id: 11, name: 'Linen Cushion Set',      category: 'home',        emoji: '🛋️', price: 69,  oldPrice: 89,  desc: 'Set of 2 premium linen cushions.',            badge: 'Sale' },
  { id: 12, name: 'Mechanical Keyboard',    category: 'electronics', emoji: '⌨️', price: 159, oldPrice: 199, desc: 'Tactile switches, RGB backlight.',             badge: null },
];

// ── STATE ──
let cart = [];
let wishlist = new Set();

const bgColors = ['#1a1a2e', '#1c1a10', '#0f1a1a', '#1a1010', '#101a12', '#1a1015'];

// ── RENDER PRODUCTS ──
function renderProducts(filter = 'all') {
  const grid = document.getElementById('productsGrid');
  const filtered = filter === 'all' ? products : products.filter(p => p.category === filter);

  grid.innerHTML = filtered.map((p, i) => `
    <div class="product-card" style="animation-delay:${i * 0.07}s">
      <div class="product-img" style="background:${bgColors[i % bgColors.length]}">
        ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
        <button class="wishlist-btn ${wishlist.has(p.id) ? 'active' : ''}" onclick="toggleWishlist(${p.id}, this)">
          ${wishlist.has(p.id) ? '❤️' : '🤍'}
        </button>
        <span>${p.emoji}</span>
      </div>
      <div class="product-info">
        <div class="product-category">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-desc">${p.desc}</div>
        <div class="product-footer">
          <div>
            <span class="price">$${p.price}</span>
            ${p.oldPrice ? `<span class="price-old">$${p.oldPrice}</span>` : ''}
          </div>
          <button class="add-btn" onclick="addToCart(${p.id})">Add to Cart</button>
        </div>
      </div>
    </div>
  `).join('');
}

// ── FILTER ──
function filterProducts(cat, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderProducts(cat);
}

// ── WISHLIST ──
function toggleWishlist(id, btn) {
  if (wishlist.has(id)) {
    wishlist.delete(id);
    btn.textContent = '🤍';
    btn.classList.remove('active');
  } else {
    wishlist.add(id);
    btn.textContent = '❤️';
    btn.classList.add('active');
    showToast('Added to Wishlist ❤️');
  }
}

// ── CART ──
function addToCart(id) {
  const product = products.find(p => p.id === id);
  const existing = cart.find(c => c.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  updateCart();
  showToast(`${product.name} added to cart 🛒`);
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  updateCart();
}

function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else updateCart();
}

function updateCart() {
  const count = cart.reduce((s, c) => s + c.qty, 0);
  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);

  document.getElementById('cartCount').textContent = count;
  document.getElementById('cartTotal').textContent = '$' + total.toFixed(2);

  const itemsEl = document.getElementById('cartItems');

  if (cart.length === 0) {
    itemsEl.innerHTML = `
      <div class="cart-empty">
        <div class="empty-icon">🛒</div>
        <p>Your cart is empty</p>
      </div>`;
    return;
  }

  itemsEl.innerHTML = cart.map(c => `
    <div class="cart-item">
      <div class="cart-item-img">${c.emoji}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${c.name}</div>
        <div class="cart-item-price">$${c.price}</div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="changeQty(${c.id}, -1)">−</button>
          <span class="qty-num">${c.qty}</span>
          <button class="qty-btn" onclick="changeQty(${c.id}, 1)">+</button>
        </div>
      </div>
      <button class="remove-item" onclick="removeFromCart(${c.id})">🗑</button>
    </div>
  `).join('');
}

// ── CART PANEL TOGGLE ──
function toggleCart() {
  document.getElementById('cartPanel').classList.toggle('open');
  document.getElementById('cartOverlay').classList.toggle('open');
}

// ── CHECKOUT ──
function checkout() {
  if (cart.length === 0) {
    showToast('Your cart is empty!');
    return;
  }
  // Save cart to sessionStorage so checkout page can read it
  sessionStorage.setItem('luxeCart', JSON.stringify(cart));
  window.location.href = 'checkout.html';
}

// ── TOAST ──
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

// ── INIT ──
renderProducts();
updateCart();