export function renderMenuCards(container, menuItems, onAddCallback) {
  if (!menuItems.length) {
    container.innerHTML = '<p>Меню наразі порожнє.</p>';
    return;
  }

  container.innerHTML = menuItems
    .map(
      (item) => `
      <article class="card">
        <div>
          <h3>${item.name}</h3>
          <p>${item.description || 'Фірмова позиція кав\'ярні'}</p>
        </div>
        <div>
          <div class="card__price">${item.price} грн</div>
          <button class="btn btn-primary" data-add-id="${item.id}">Додати до кошика</button>
        </div>
      </article>
    `
    )
    .join('');

  container.querySelectorAll('[data-add-id]').forEach((btn) => {
    btn.addEventListener('click', () => onAddCallback(Number(btn.dataset.addId)));
  });
}

export function renderCart(container, totalEl, cartItems, onRemoveCallback) {
  if (!cartItems.length) {
    container.innerHTML = '<p>Кошик порожній</p>';
    totalEl.textContent = '0';
    return;
  }

  let total = 0;
  container.innerHTML = cartItems
    .map((item, idx) => {
      total += item.price * item.quantity;
      return `
        <div class="cart-item">
          <span>${item.name} × ${item.quantity}</span>
          <span>
            <b>${item.price * item.quantity} грн</b>
            <button class="btn btn-danger" data-remove-idx="${idx}" title="Прибрати">✕</button>
          </span>
        </div>
      `;
    })
    .join('');

  totalEl.textContent = total;

  container.querySelectorAll('[data-remove-idx]').forEach((btn) => {
    btn.addEventListener('click', () => onRemoveCallback(Number(btn.dataset.removeIdx)));
  });
}

export function renderAdminList(container, menuItems, onDeleteCallback) {
  container.innerHTML = menuItems
    .map(
      (item) => `
      <div class="admin-item">
        <span><b>${item.name}</b> — ${item.price} грн</span>
        <button class="btn btn-danger" data-del-id="${item.id}">Видалити</button>
      </div>
    `
    )
    .join('');

  container.querySelectorAll('[data-del-id]').forEach((btn) => {
    btn.addEventListener('click', () => onDeleteCallback(Number(btn.dataset.delId)));
  });
}
