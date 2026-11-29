import { apiService } from './api.js';
import { renderMenuCards, renderCart, renderAdminList } from './components.js';

let menu = [];
let cart = [];

const loaderEl = document.getElementById('loader');
const notifyEl = document.getElementById('notification');
const menuGridEl = document.getElementById('menu-grid');
const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total-price');
const adminListEl = document.getElementById('admin-menu-list');

function setLoading(isLoading) {
  loaderEl.classList.toggle('hidden', !isLoading);
}

function showNotification(message, type = 'success') {
  notifyEl.textContent = message;
  notifyEl.className = `notification ${type}`;
  setTimeout(() => notifyEl.classList.add('hidden'), 4000);
}

function updateUI() {
  renderMenuCards(menuGridEl, menu, handleAddToCart);
  renderCart(cartItemsEl, cartTotalEl, cart, handleRemoveFromCart);
  renderAdminList(adminListEl, menu, handleDeleteProduct);
}

async function initApp() {
  setLoading(true);
  try {
    menu = await apiService.fetchMenu();
    updateUI();
  } catch (err) {
    showNotification(err.message, 'error');
  } finally {
    setLoading(false);
  }
}

function handleAddToCart(menuItemId) {
  const product = menu.find((m) => m.id === menuItemId);
  if (!product) return;

  const existing = cart.find((c) => c.menuItemId === menuItemId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ menuItemId: product.id, name: product.name, price: product.price, quantity: 1 });
  }
  updateUI();
}

function handleRemoveFromCart(index) {
  cart.splice(index, 1);
  updateUI();
}

// Відправка замовлення (POST /api/orders)
document.getElementById('order-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!cart.length) {
    showNotification('Додайте хоча б одну позицію до кошика!', 'error');
    return;
  }

  const clientName = document.getElementById('client-name').value.trim();
  const pickupTime = document.getElementById('pickup-time').value;

  setLoading(true);
  try {
    await apiService.createOrder({
      clientName,
      pickupTime,
      items: cart.map((c) => ({ menuItemId: c.menuItemId, quantity: c.quantity }))
    });
    showNotification(`Дякуємо, ${clientName}! Замовлення успішно оформлено на ${pickupTime}.`, 'success');
    cart = [];
    e.target.reset();
    document.getElementById('pickup-time').value = '12:30';
    updateUI();
  } catch (err) {
    showNotification(err.message, 'error');
  } finally {
    setLoading(false);
  }
});

// Додавання нової позиції адміністратором (POST /api/menu)
document.getElementById('add-product-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('prod-name').value.trim();
  const description = document.getElementById('prod-desc').value.trim();
  const price = Number(document.getElementById('prod-price').value);

  setLoading(true);
  try {
    const created = await apiService.addMenuItem({ name, description, price });
    menu.push(created);
    updateUI();
    e.target.reset();
    showNotification(`Позицію "${created.name}" додано до меню!`, 'success');
  } catch (err) {
    showNotification(err.message, 'error');
  } finally {
    setLoading(false);
  }
});

// Видалення позиції адміністратором (DELETE /api/menu/:id)
async function handleDeleteProduct(id) {
  setLoading(true);
  try {
    await apiService.deleteMenuItem(id);
    menu = menu.filter((m) => m.id !== id);
    updateUI();
    showNotification('Позицію видалено з меню.', 'success');
  } catch (err) {
    showNotification(err.message, 'error');
  } finally {
    setLoading(false);
  }
}

// Перемикання вкладок
const btnClient = document.getElementById('btn-tab-client');
const btnAdmin = document.getElementById('btn-tab-admin');
const clientSection = document.getElementById('client-section');
const adminSection = document.getElementById('admin-section');

btnClient.addEventListener('click', () => {
  clientSection.classList.remove('hidden');
  adminSection.classList.add('hidden');
  btnClient.classList.add('active');
  btnAdmin.classList.remove('active');
});

btnAdmin.addEventListener('click', () => {
  adminSection.classList.remove('hidden');
  clientSection.classList.add('hidden');
  btnAdmin.classList.add('active');
  btnClient.classList.remove('active');
});

initApp();
