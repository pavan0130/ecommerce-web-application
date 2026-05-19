// ============================================================
// app.js - E-Commerce Frontend Application
// Complete SPA logic with authentication, product browsing,
// cart management, checkout, order history, and admin dashboard.
// ============================================================

const API = '/api';

// ==========================================
// State & Helpers
// ==========================================
function getToken() { return localStorage.getItem('token'); }
function getUser() {
  try { return JSON.parse(localStorage.getItem('user')); }
  catch { return null; }
}
function isAdmin() {
  const u = getUser();
  return u && u.role === 'admin';
}

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getToken()}`,
  };
}

async function apiFetch(url, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    headers: { ...authHeaders(), ...(opts.headers || {}) },
  });
  if (res.status === 401) {
    localStorage.clear();
    window.location.href = '/login.html';
    return null;
  }
  return res;
}

function escapeHtml(str) {
  if (!str) return '';
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function showAlert(containerId, message, type = 'error') {
  const el = document.getElementById(containerId);
  if (el) {
    el.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
    setTimeout(() => { el.innerHTML = ''; }, 4000);
  }
}

// ==========================================
// Navbar Update
// ==========================================
function updateNavbar() {
  const user = getUser();
  const token = getToken();
  const loginLink = document.getElementById('login-link');
  const logoutBtn = document.getElementById('logout-btn');
  const navUsername = document.getElementById('nav-username');
  const navRole = document.getElementById('nav-role');
  const adminNav = document.getElementById('admin-nav');

  if (token && user) {
    if (loginLink) loginLink.classList.add('hidden');
    if (logoutBtn) logoutBtn.classList.remove('hidden');
    if (navUsername) { navUsername.textContent = `👤 ${user.username}`; navUsername.classList.remove('hidden'); }
    if (navRole) {
      navRole.textContent = user.role;
      navRole.className = `role-badge role-${user.role}`;
      navRole.classList.remove('hidden');
    }
    if (adminNav) {
      if (user.role === 'admin') adminNav.classList.remove('hidden');
      else adminNav.classList.add('hidden');
    }
  } else {
    if (loginLink) loginLink.classList.remove('hidden');
    if (logoutBtn) logoutBtn.classList.add('hidden');
    if (navUsername) navUsername.classList.add('hidden');
    if (navRole) navRole.classList.add('hidden');
    if (adminNav) adminNav.classList.add('hidden');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updateNavbar();
  updateCartCount();

  // Logout button
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.clear();
      window.location.href = '/';
    });
  }
});

// ==========================================
// Cart Count Badge
// ==========================================
async function updateCartCount() {
  const badge = document.getElementById('cart-count');
  if (!badge || !getToken()) return;

  try {
    const res = await apiFetch(`${API}/cart`);
    if (!res) return;
    const items = await res.json();
    const count = items.reduce((s, i) => s + i.quantity, 0);
    if (count > 0) {
      badge.textContent = count;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  } catch {
    // silently fail
  }
}

// ==========================================
// SPA Navigation
// ==========================================
function navigate(page) {
  const app = document.getElementById('app');
  if (!app) return;
  if (!getToken()) { window.location.href = '/login.html'; return; }

  switch (page) {
    case 'home': renderHome(); break;
    case 'cart': renderCart(); break;
    case 'orders': renderOrders(); break;
    case 'admin': renderAdmin(); break;
    default: renderHome();
  }
  window.scrollTo(0, 0);
}

// ==========================================
// RENDER: Home - Product Browsing
// ==========================================
async function renderHome() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="page-header">
      <h1>🛍️ Products</h1>
    </div>
    <div class="search-bar">
      <input type="text" id="search-input" placeholder="Search products..." oninput="searchProducts()">
      <select id="category-filter" onchange="searchProducts()">
        <option value="">All Categories</option>
      </select>
    </div>
    <div id="product-grid" class="product-grid">
      <div class="spinner-container"><div class="spinner"></div></div>
    </div>
  `;

  // Load categories
  try {
    const res = await apiFetch(`${API}/products/categories`);
    if (res) {
      const cats = await res.json();
      const sel = document.getElementById('category-filter');
      cats.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        sel.appendChild(opt);
      });
    }
  } catch {}

  // Load products
  searchProducts();
}

async function searchProducts() {
  const query = document.getElementById('search-input')?.value || '';
  const category = document.getElementById('category-filter')?.value || '';
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  const params = new URLSearchParams();
  if (query) params.set('search', query);
  if (category) params.set('category', category);

  try {
    const res = await apiFetch(`${API}/products?${params}`);
    if (!res) return;
    const products = await res.json();
    renderProductGrid(products);
  } catch {
    grid.innerHTML = '<div class="alert alert-error">Failed to load products</div>';
  }
}

function renderProductGrid(products) {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;">
        <div class="icon">🔍</div>
        <h3>No products found</h3>
        <p>Try a different search or category.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = products.map(p => {
    const stockClass = p.stock <= 0 ? 'stock-out' : p.stock < 10 ? 'stock-low' : '';
    const stockText = p.stock <= 0 ? 'Out of stock' : `${p.stock} in stock`;

    return `
      <div class="product-card">
        ${p.image_url
          ? `<img class="product-image" src="${p.image_url}" alt="${escapeHtml(p.name)}" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22200%22><rect fill=%22%234f46e5%22 width=%22400%22 height=%22200%22/><text x=%2250%22 y=%2250%22 fill=%22white%22 font-size=%2224%22>🛍️</text></svg>'">`
          : `<div class="product-image-placeholder">🛍️</div>`
        }
        <div class="product-body">
          <div class="product-category">${escapeHtml(p.category)}</div>
          <div class="product-name">${escapeHtml(p.name)}</div>
          <div class="product-description">${escapeHtml(p.description)}</div>
          <div class="product-footer">
            <div>
              <div class="product-price">$${Number(p.price).toFixed(2)}</div>
              <div class="product-stock ${stockClass}">${stockText}</div>
            </div>
            <button class="btn btn-primary btn-sm" onclick="addToCart(${p.id})" ${p.stock <= 0 ? 'disabled' : ''}>
              ${p.stock <= 0 ? 'Sold Out' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// ==========================================
// CART Operations
// ==========================================
async function addToCart(productId) {
  if (!getToken()) { window.location.href = '/login.html'; return; }

  try {
    const res = await apiFetch(`${API}/cart`, {
      method: 'POST',
      body: JSON.stringify({ product_id: productId, quantity: 1 }),
    });
    if (!res) return;
    const data = await res.json();
    if (res.ok) {
      showAlert('cart-alert', 'Added to cart!', 'success');
      updateCartCount();
    } else {
      showAlert('cart-alert', data.error || 'Failed to add', 'error');
    }
  } catch {
    showAlert('cart-alert', 'Network error', 'error');
  }
}

// ==========================================
// RENDER: Cart Page
// ==========================================
async function renderCart() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="cart-page">
      <div class="page-header">
        <h1>🛒 Your Cart</h1>
      </div>
      <div id="cart-alert"></div>
      <div id="cart-content">
        <div class="spinner-container"><div class="spinner"></div></div>
      </div>
    </div>
  `;

  try {
    const res = await apiFetch(`${API}/cart`);
    if (!res) return;
    const items = await res.json();
    renderCartItems(items);
  } catch {
    document.getElementById('cart-content').innerHTML = '<div class="alert alert-error">Failed to load cart</div>';
  }
}

function renderCartItems(items) {
  const container = document.getElementById('cart-content');
  if (!container) return;

  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Browse products and add items to your cart.</p>
        <div class="mt-2"><button class="btn btn-primary" onclick="navigate('home')">Browse Products</button></div>
      </div>
    `;
    return;
  }

  const total = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);

  container.innerHTML = `
    ${items.map(item => `
      <div class="cart-item" data-cart-id="${item.id}">
        ${item.image_url
          ? `<img class="cart-item-image" src="${item.image_url}" alt="${escapeHtml(item.name)}">`
          : `<div class="cart-item-image" style="background:var(--primary);display:flex;align-items:center;justify-content:center;font-size:2rem;">🛍️</div>`
        }
        <div class="cart-item-info">
          <div class="cart-item-name">${escapeHtml(item.name)}</div>
          <div class="cart-item-price">$${Number(item.price).toFixed(2)}</div>
        </div>
        <div class="cart-item-actions">
          <div class="quantity-control">
            <button onclick="updateCartQty(${item.id}, ${item.quantity - 1})">−</button>
            <span>${item.quantity}</span>
            <button onclick="updateCartQty(${item.id}, ${item.quantity + 1})">+</button>
          </div>
          <button class="btn btn-sm btn-danger" onclick="removeFromCart(${item.id})">Remove</button>
        </div>
      </div>
    `).join('')}

    <div class="cart-summary">
      <div class="cart-summary-row">
        <span>Subtotal (${items.reduce((s, i) => s + i.quantity, 0)} items)</span>
        <span>$${total.toFixed(2)}</span>
      </div>
      <div class="cart-summary-row">
        <span>Shipping</span>
        <span>Free</span>
      </div>
      <div class="cart-summary-row total">
        <span>Total</span>
        <span>$${total.toFixed(2)}</span>
      </div>
      <button class="btn btn-success btn-lg" style="width:100%;margin-top:1rem;" onclick="checkout()">
        Proceed to Checkout
      </button>
    </div>
  `;
}

async function updateCartQty(cartId, qty) {
  if (qty < 1) {
    removeFromCart(cartId);
    return;
  }

  try {
    const res = await apiFetch(`${API}/cart/${cartId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity: qty }),
    });
    if (res && res.ok) {
      renderCart();
      updateCartCount();
    }
  } catch {}
}

async function removeFromCart(cartId) {
  try {
    const res = await apiFetch(`${API}/cart/${cartId}`, { method: 'DELETE' });
    if (res && res.ok) {
      renderCart();
      updateCartCount();
    }
  } catch {}
}

// ==========================================
// CHECKOUT
// ==========================================
async function checkout() {
  if (!confirm('Place your order now?')) return;

  try {
    const res = await apiFetch(`${API}/orders`, { method: 'POST' });
    if (!res) return;
    const data = await res.json();

    if (res.ok) {
      showAlert('cart-alert', `🎉 Order #${data.id} placed successfully!`, 'success');
      updateCartCount();
      // Show orders after 1.5s
      setTimeout(() => navigate('orders'), 1500);
    } else {
      showAlert('cart-alert', data.error || 'Checkout failed', 'error');
    }
  } catch {
    showAlert('cart-alert', 'Network error during checkout', 'error');
  }
}

// ==========================================
// RENDER: Orders
// ==========================================
async function renderOrders() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="page-header">
      <h1>📦 My Orders</h1>
    </div>
    <div id="orders-content">
      <div class="spinner-container"><div class="spinner"></div></div>
    </div>
  `;

  try {
    const res = await apiFetch(`${API}/orders`);
    if (!res) return;
    const orders = await res.json();
    renderOrderList(orders);
  } catch {
    document.getElementById('orders-content').innerHTML = '<div class="alert alert-error">Failed to load orders</div>';
  }
}

function renderOrderList(orders) {
  const container = document.getElementById('orders-content');
  if (!container) return;

  if (orders.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="icon">📦</div>
        <h3>No orders yet</h3>
        <p>Your order history will appear here.</p>
        <div class="mt-2"><button class="btn btn-primary" onclick="navigate('home')">Start Shopping</button></div>
      </div>
    `;
    return;
  }

  container.innerHTML = orders.map(order => `
    <div class="order-card">
      <div class="order-header">
        <div>
          <div class="order-id">Order #${order.id}</div>
          <div class="order-date">${new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
        </div>
        <div style="text-align:right;">
          <div class="order-status status-${order.status}">${order.status}</div>
          <div class="order-total mt-1">$${Number(order.total_amount).toFixed(2)}</div>
        </div>
      </div>
      ${order.items && order.items.length > 0 ? `
        <div class="order-items">
          ${order.items.map(item => `
            <div class="order-item-row">
              <span>${escapeHtml(item.name)} × ${item.quantity}</span>
              <span>$${(Number(item.price) * item.quantity).toFixed(2)}</span>
            </div>
          `).join('')}
        </div>
      ` : ''}
    </div>
  `).join('');
}

// ==========================================
// RENDER: Admin Dashboard
// ==========================================
async function renderAdmin() {
  const user = getUser();
  if (!user || user.role !== 'admin') {
    document.getElementById('app').innerHTML = '<div class="alert alert-error mt-2">Access denied. Admin only.</div>';
    return;
  }

  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="page-header">
      <h1>⚙️ Admin Dashboard</h1>
      <div>
        <button class="btn btn-primary" onclick="showAddProductModal()">+ Add Product</button>
      </div>
    </div>

    <div class="admin-stats" id="admin-stats">
      <div class="spinner-container" style="grid-column:1/-1;"><div class="spinner"></div></div>
    </div>

    <div id="admin-products">
      <div class="spinner-container"><div class="spinner"></div></div>
    </div>
  `;

  await loadAdminStats();
  await loadAdminProducts();
}

async function loadAdminStats() {
  try {
    const [prodRes, ordRes] = await Promise.all([
      apiFetch(`${API}/products?limit=1000`),
      apiFetch(`${API}/orders/admin`),
    ]);
    if (!prodRes || !ordRes) return;

    const products = await prodRes.json();
    const orders = await ordRes.json();

    const totalProducts = products.length;
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((s, o) => s + Number(o.total_amount), 0);
    const lowStock = products.filter(p => p.stock < 10).length;

    document.getElementById('admin-stats').innerHTML = `
      <div class="stat-card"><div class="stat-number">${totalProducts}</div><div class="stat-label">Products</div></div>
      <div class="stat-card"><div class="stat-number">${totalOrders}</div><div class="stat-label">Orders</div></div>
      <div class="stat-card"><div class="stat-number">$${totalRevenue.toFixed(2)}</div><div class="stat-label">Revenue</div></div>
      <div class="stat-card"><div class="stat-number">${lowStock}</div><div class="stat-label">Low Stock Items</div></div>
    `;
  } catch {}
}

async function loadAdminProducts() {
  try {
    const res = await apiFetch(`${API}/products?limit=1000`);
    if (!res) return;
    const products = await res.json();
    const container = document.getElementById('admin-products');

    if (products.length === 0) {
      container.innerHTML = '<div class="empty-state"><h3>No products</h3></div>';
      return;
    }

    container.innerHTML = `
      <h3 style="margin-bottom:1rem;">All Products</h3>
      <div style="overflow-x:auto;">
        <table class="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${products.map(p => `
              <tr>
                <td>#${p.id}</td>
                <td><strong>${escapeHtml(p.name)}</strong></td>
                <td>${escapeHtml(p.category)}</td>
                <td>$${Number(p.price).toFixed(2)}</td>
                <td style="color:${p.stock < 10 ? 'var(--danger)' : 'inherit'};font-weight:${p.stock < 10 ? '700' : '400'}">${p.stock}</td>
                <td>
                  <button class="btn btn-sm btn-secondary" onclick="showEditProductModal(${p.id})">Edit</button>
                  <button class="btn btn-sm btn-danger" onclick="deleteProduct(${p.id})">Delete</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch {}
}

// ==========================================
// ADMIN: Add/Edit Product Modals
// ==========================================
function showAddProductModal() {
  showProductModal(null);
}

function showEditProductModal(productId) {
  showProductModal(productId);
}

function showProductModal(editId) {
  // Remove existing modal
  document.querySelectorAll('.modal-overlay').forEach(el => el.remove());

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

  const isEdit = editId !== null;

  overlay.innerHTML = `
    <div class="modal">
      <h2>${isEdit ? 'Edit Product' : 'Add New Product'}</h2>
      <form id="product-form">
        <div class="form-group">
          <label>Product Name *</label>
          <input type="text" id="pf-name" required placeholder="Product name">
        </div>
        <div class="form-group">
          <label>Description</label>
          <textarea id="pf-description" placeholder="Product description"></textarea>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Price * ($)</label>
            <input type="number" id="pf-price" step="0.01" min="0" required placeholder="0.00">
          </div>
          <div class="form-group">
            <label>Stock</label>
            <input type="number" id="pf-stock" min="0" value="0">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Category</label>
            <input type="text" id="pf-category" placeholder="e.g. Electronics">
          </div>
          <div class="form-group">
            <label>Image URL</label>
            <input type="url" id="pf-image" placeholder="https://...">
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Update' : 'Add'} Product</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(overlay);

  const form = document.getElementById('product-form');

  if (isEdit) {
    // Fetch current product data
    fetch(`${API}/products?limit=1000`, { headers: authHeaders() })
      .then(r => r.json())
      .then(products => {
        const p = products.find(x => x.id === editId);
        if (p) {
          document.getElementById('pf-name').value = p.name;
          document.getElementById('pf-description').value = p.description || '';
          document.getElementById('pf-price').value = p.price;
          document.getElementById('pf-stock').value = p.stock;
          document.getElementById('pf-category').value = p.category;
          document.getElementById('pf-image').value = p.image_url || '';
        }
      })
      .catch(() => {});
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      name: document.getElementById('pf-name').value,
      description: document.getElementById('pf-description').value,
      price: parseFloat(document.getElementById('pf-price').value) || 0,
      stock: parseInt(document.getElementById('pf-stock').value) || 0,
      category: document.getElementById('pf-category').value || 'Uncategorized',
      image_url: document.getElementById('pf-image').value || null,
    };

    try {
      const res = await apiFetch(`${API}/products${isEdit ? `/${editId}` : ''}`, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(data),
      });
      if (!res) return;
      const result = await res.json();
      if (res.ok) {
        overlay.remove();
        loadAdminProducts();
        loadAdminStats();
      } else {
        alert(result.error || 'Failed to save product');
      }
    } catch {
      alert('Network error');
    }
  });
}

async function deleteProduct(productId) {
  if (!confirm('Delete this product permanently?')) return;

  try {
    const res = await apiFetch(`${API}/products/${productId}`, { method: 'DELETE' });
    if (res && res.ok) {
      loadAdminProducts();
      loadAdminStats();
    }
  } catch {}
}

// ==========================================
// AUTH PAGES - Login & Register
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  // Login form
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;

      try {
        const res = await fetch(`${API}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();

        if (!res.ok) {
          showAlert('alert-container', data.error || 'Login failed');
          return;
        }

        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        window.location.href = '/';
      } catch {
        showAlert('alert-container', 'Network error');
      }
    });
  }

  // Register form
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('reg-username').value;
      const email = document.getElementById('reg-email').value;
      const password = document.getElementById('reg-password').value;

      try {
        const res = await fetch(`${API}/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, email, password }),
        });
        const data = await res.json();

        if (!res.ok) {
          showAlert('alert-container', data.error || 'Registration failed');
          return;
        }

        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        window.location.href = '/';
      } catch {
        showAlert('alert-container', 'Network error');
      }
    });
  }

  // Auto-render home if logged in on index page
  if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
    const token = getToken();
    if (token) {
      renderHome();
    }
  }
});
