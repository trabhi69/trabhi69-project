// ── CHECKOUT STATE ──
let currentStep = 1;
let shippingCost = 5.99;
let shippingLabel = 'Standard';
let discountAmount = 0;
let promoApplied = false;
let activePayment = 'card';

// ── LOAD CART FROM SESSIONSSTORAGE OR LOCALSTORAGE ──
// Cart is stored by script.js or we read from window.cart if on same session
function getCart() {
  // Try to get cart from sessionStorage (set by script.js on checkout redirect)
  const stored = sessionStorage.getItem('luxeCart');
  if (stored) return JSON.parse(stored);
  return [];
}

const cartData = getCart();

// ── INIT SUMMARY ──
function initSummary() {
  const itemsEl = document.getElementById('summaryItems');

  if (!cartData || cartData.length === 0) {
    itemsEl.innerHTML = `<p class="empty-summary">No items in cart. <a href="index.html">Go shopping →</a></p>`;
    updateTotals();
    return;
  }

  itemsEl.innerHTML = cartData.map(item => `
    <div class="summary-item">
      <div class="summary-item-img">
        ${item.emoji}
        <span class="summary-item-qty">${item.qty}</span>
      </div>
      <div class="summary-item-info">
        <div class="summary-item-name">${item.name}</div>
        <div class="summary-item-price">$${item.price} × ${item.qty}</div>
      </div>
      <div class="summary-item-total">$${(item.price * item.qty).toFixed(2)}</div>
    </div>
  `).join('');

  updateTotals();
}

function updateTotals() {
  const subtotal = cartData.reduce((s, c) => s + c.price * c.qty, 0);
  const total = subtotal + shippingCost - discountAmount;

  document.getElementById('sumSubtotal').textContent = '$' + subtotal.toFixed(2);
  document.getElementById('sumShipping').textContent = '$' + shippingCost.toFixed(2);
  document.getElementById('sumTotal').textContent = '$' + Math.max(0, total).toFixed(2);

  if (discountAmount > 0) {
    document.getElementById('sumDiscount').textContent = '−$' + discountAmount.toFixed(2);
    document.getElementById('discountLine').classList.remove('hidden');
  } else {
    document.getElementById('discountLine').classList.add('hidden');
  }
}

// ── STEP NAVIGATION ──
function goToStep(step) {
  if (step > currentStep && !validateStep(currentStep)) return;

  document.getElementById(`section-${currentStep}`).classList.add('hidden');
  document.getElementById(`section-${step}`).classList.remove('hidden');

  // Update step indicators
  for (let i = 1; i <= 3; i++) {
    const ind = document.getElementById(`step-indicator-${i}`);
    ind.classList.remove('active', 'done');
    if (i < step) ind.classList.add('done');
    if (i === step) ind.classList.add('active');
    // Replace number with checkmark for done steps
    const num = ind.querySelector('.step-num');
    if (i < step) num.textContent = '✓';
    else num.textContent = i;
  }

  currentStep = step;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── VALIDATION ──
function validateStep(step) {
  let valid = true;

  const setError = (id, msg) => {
    const el = document.getElementById(`err-${id}`);
    const input = document.getElementById(id);
    if (el) el.textContent = msg;
    if (input) {
      if (msg) input.classList.add('error-field');
      else input.classList.remove('error-field');
    }
    if (msg) valid = false;
  };

  const clearErrors = (...ids) => ids.forEach(id => setError(id, ''));

  if (step === 1) {
    clearErrors('firstName', 'lastName', 'email', 'phone');
    const fn = document.getElementById('firstName').value.trim();
    const ln = document.getElementById('lastName').value.trim();
    const em = document.getElementById('email').value.trim();
    const ph = document.getElementById('phone').value.trim();

    if (!fn) setError('firstName', 'First name is required.');
    if (!ln) setError('lastName', 'Last name is required.');
    if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) setError('email', 'Enter a valid email.');
    if (!ph || ph.length < 7) setError('phone', 'Enter a valid phone number.');
  }

  if (step === 2) {
    clearErrors('address', 'city', 'state', 'zip', 'country');
    const addr  = document.getElementById('address').value.trim();
    const city  = document.getElementById('city').value.trim();
    const state = document.getElementById('state').value.trim();
    const zip   = document.getElementById('zip').value.trim();
    const country = document.getElementById('country').value;

    if (!addr)    setError('address', 'Street address is required.');
    if (!city)    setError('city', 'City is required.');
    if (!state)   setError('state', 'State is required.');
    if (!zip)     setError('zip', 'ZIP code is required.');
    if (!country) setError('country', 'Please select a country.');
  }

  return valid;
}

function validatePayment() {
  let valid = true;

  const setError = (id, msg) => {
    const el = document.getElementById(`err-${id}`);
    const input = document.getElementById(id);
    if (el) el.textContent = msg;
    if (input) {
      if (msg) input.classList.add('error-field');
      else input.classList.remove('error-field');
    }
    if (msg) valid = false;
  };

  if (activePayment === 'card') {
    const name   = document.getElementById('cardName').value.trim();
    const num    = document.getElementById('cardNumber').value.replace(/\s/g,'');
    const exp    = document.getElementById('expiry').value.trim();
    const cvv    = document.getElementById('cvv').value.trim();

    setError('cardName', name ? '' : 'Name is required.');
    setError('cardNumber', num.length === 16 ? '' : 'Enter a valid 16-digit card number.');
    setError('expiry', /^\d{2}\s?\/\s?\d{2}$/.test(exp) ? '' : 'Enter expiry as MM / YY.');
    setError('cvv', (cvv.length === 3 || cvv.length === 4) ? '' : 'Enter a valid CVV.');
  }

  if (activePayment === 'upi') {
    const upi = document.getElementById('upiId').value.trim();
    setError('upiId', /^[\w.\-]+@[\w]+$/.test(upi) ? '' : 'Enter a valid UPI ID (e.g. name@upi).');
  }

  return valid;
}

// ── SHIPPING ──
function updateShipping(cost, label) {
  shippingCost = cost;
  shippingLabel = label;
  updateTotals();
}

// ── PAYMENT SWITCH ──
function switchPayment(type, btn) {
  activePayment = type;
  document.querySelectorAll('.pay-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('pay-card').classList.add('hidden');
  document.getElementById('pay-upi').classList.add('hidden');
  document.getElementById('pay-cod').classList.add('hidden');
  document.getElementById(`pay-${type}`).classList.remove('hidden');
}

// ── CARD FORMATTING ──
function formatCard(input) {
  let val = input.value.replace(/\D/g, '').slice(0, 16);
  input.value = val.replace(/(.{4})/g, '$1 ').trim();

  const icon = document.getElementById('cardIcon');
  if (val.startsWith('4')) icon.textContent = '💳';
  else if (val.startsWith('5')) icon.textContent = '🟠';
  else if (val.startsWith('3')) icon.textContent = '🟦';
  else icon.textContent = '💳';
}

function formatExpiry(input) {
  let val = input.value.replace(/\D/g, '').slice(0, 4);
  if (val.length >= 3) val = val.slice(0,2) + ' / ' + val.slice(2);
  input.value = val;
}

// ── PROMO CODE ──
const PROMO_CODES = {
  'LUXE10': 0.10,
  'SAVE20': 0.20,
  'WELCOME': 0.15,
};

function applyPromo() {
  if (promoApplied) {
    showPromoMsg('A promo code is already applied.', false);
    return;
  }
  const code = document.getElementById('promoInput').value.trim().toUpperCase();
  const subtotal = cartData.reduce((s, c) => s + c.price * c.qty, 0);

  if (PROMO_CODES[code]) {
    discountAmount = parseFloat((subtotal * PROMO_CODES[code]).toFixed(2));
    promoApplied = true;
    updateTotals();
    showPromoMsg(`✓ Code "${code}" applied! You saved $${discountAmount.toFixed(2)}`, true);
    document.getElementById('promoInput').disabled = true;
  } else {
    showPromoMsg('Invalid promo code. Try LUXE10, SAVE20, or WELCOME.', false);
  }
}

function showPromoMsg(msg, success) {
  const el = document.getElementById('promoMsg');
  el.textContent = msg;
  el.className = 'promo-msg ' + (success ? 'success' : 'fail');
}

// ── PLACE ORDER ──
function placeOrder() {
  if (!validateStep(2)) { goToStep(2); return; }
  if (!validatePayment()) return;

  const btn = document.querySelector('.place-order-btn');
  btn.disabled = true;
  document.getElementById('orderBtnText').textContent = 'Processing…';

  setTimeout(() => {
    const orderNum = 'LX-' + Math.floor(100000 + Math.random() * 900000);
    document.getElementById('orderNum').textContent = '#' + orderNum;
    document.getElementById('successModal').classList.remove('hidden');
    sessionStorage.removeItem('luxeCart');
  }, 1800);
}

// ── INIT ──
initSummary();