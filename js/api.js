const API_BASE_URL = 'http://localhost:3000/api';
const ADMIN_TOKEN = 'Bearer admin-secret-token';

// Резервні дані на випадок, якщо локальний Back-end сервер не запущено під час демонстрації
const FALLBACK_MENU = [
  { id: 1, name: 'Капучино', description: 'Класичний кавовий напій з ніжною молочною пінкою, 250 мл', price: 65 },
  { id: 2, name: 'Лате Карамель', description: 'Еспресо з молоком та карамельним сиропом, 300 мл', price: 75 },
  { id: 3, name: 'Флет Вайт', description: 'Подвійний еспресо з оксамитовим молоком, 200 мл', price: 70 },
  { id: 4, name: 'Круасан мигдалевий', description: 'Свіжа випічка з мигдалевим кремом, 110 г', price: 85 }
];

export const apiService = {
  async fetchMenu() {
    try {
      const response = await fetch(`${API_BASE_URL}/menu`);
      if (!response.ok) throw new Error(`Помилка сервера: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.warn('Back-end недоступний, використано локальний кеш меню:', error.message);
      return JSON.parse(localStorage.getItem('coffeego_menu')) || FALLBACK_MENU;
    }
  },

  async createOrder(orderPayload) {
    try {
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Не вдалося оформити замовлення');
      return data;
    } catch (error) {
      if (error.message.includes('Failed to fetch')) {
        return { id: Date.now(), ...orderPayload, status: 'PENDING (Offline Demo)' };
      }
      throw error;
    }
  },

  async addMenuItem(itemPayload) {
    try {
      const response = await fetch(`${API_BASE_URL}/menu`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': ADMIN_TOKEN
        },
        body: JSON.stringify(itemPayload)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Помилка додавання позиції');
      return data;
    } catch (error) {
      if (error.message.includes('Failed to fetch')) {
        const current = JSON.parse(localStorage.getItem('coffeego_menu')) || FALLBACK_MENU;
        const created = { id: Date.now(), ...itemPayload };
        localStorage.setItem('coffeego_menu', JSON.stringify([...current, created]));
        return created;
      }
      throw error;
    }
  },

  async deleteMenuItem(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/menu/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': ADMIN_TOKEN }
      });
      if (!response.ok && response.status !== 204) {
        throw new Error(`Помилка видалення: ${response.status}`);
      }
    } catch (error) {
      if (error.message.includes('Failed to fetch')) {
        const current = JSON.parse(localStorage.getItem('coffeego_menu')) || FALLBACK_MENU;
        localStorage.setItem('coffeego_menu', JSON.stringify(current.filter(i => i.id !== id)));
        return;
      }
      throw error;
    }
  }
};
