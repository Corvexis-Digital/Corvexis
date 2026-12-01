// ============================================
// mARK Dashboard Page — Auth-Gated
// ============================================

import { requireAuth, getCurrentUser } from '../utils/auth.js';
import { initPage } from '../app.js';
import { createSalesChart, createCategoryChart } from '../components/charts.js';
import { initMap, addSupplierMarkers, addSafetyOverlay } from '../components/map.js';
import { showToast } from '../components/toast.js';
import { formatCurrency, timeAgo, animateValue, getGreeting } from '../utils/helpers.js';
import { getDefaultUser, CHART_COLORS } from '../utils/constants.js';
import { suppliers, loadSuppliers } from '../data/mock-suppliers.js';
import { orders, salesRecords } from '../data/mock-orders.js';
import { safetyReports } from '../data/mock-community.js';
import { supabase } from '../utils/supabase.js';
import { buildEntrepreneurWidgets } from '../components/entrepreneur.js';

// ── Auth Gate ──────────────────────────────────────────────────
async function boot() {
  try {
    const profile = await requireAuth();
    const user = getDefaultUser(profile);
    initDashboard(user, profile);
  } catch (err) {
    if (err.message === 'AUTH_REDIRECT') return; // silently stop — redirect is happening
    console.error('Dashboard boot failed:', err);
  }
}

boot();

// ── Dashboard Initialization ──────────────────────────────────
function initDashboard(user, profile) {
  const content = initPage({
    pageId: 'dashboard',
    pageTitle: `${getGreeting()}, ${user.ownerName.split(' ')[0]} 👋`,
    showGreeting: false,
    user,
  });

  buildDashboard(content, user, profile);
}

async function buildDashboard(container, user, profile) {
  // === STAT CARDS ROW ===
  // Try to fetch live sales from Supabase, fallback to mock
  let liveSalesRecords = salesRecords;
  try {
    const { data, error } = await supabase
      .from('sales')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(100);
    if (!error && data && data.length > 0) {
      liveSalesRecords = data.map(s => ({
        id: s.id,
        productId: s.product_name,
        name: s.product_name,
        quantity: s.quantity,
        total: parseFloat(s.total),
        payment: s.payment_method,
        date: s.created_at,
      }));
    }
  } catch (e) {
    console.warn('Sales fetch failed, using mock data:', e.message);
  }

  const todaySales = liveSalesRecords
    .filter(s => {
      const d = new Date(s.date);
      const now = new Date();
      return d.toDateString() === now.toDateString();
    })
    .reduce((sum, s) => sum + s.total, 0);

  const pendingOrders = orders.filter(o => ['placed', 'confirmed', 'in_transit'].includes(o.status)).length;

  const statsRow = document.createElement('div');
  statsRow.className = 'grid grid-4 animate-fade-in-up';
  statsRow.innerHTML = `
    <div class="stat-card revenue">
      <div class="stat-card-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
        </svg>
      </div>
      <div class="stat-card-label">Today's Revenue</div>
      <div class="stat-card-value" id="stat-revenue">R0</div>
      <div class="stat-card-trend up">↑ 12.5% vs yesterday</div>
    </div>

    <div class="stat-card orders">
      <div class="stat-card-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>
          <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
        </svg>
      </div>
      <div class="stat-card-label">Pending Orders</div>
      <div class="stat-card-value" id="stat-orders">${pendingOrders}</div>
      <div class="stat-card-trend up">1 arriving soon</div>
    </div>

    <div class="stat-card alerts">
      <div class="stat-card-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
          <line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/>
        </svg>
      </div>
      <div class="stat-card-label">Low Stock Alerts</div>
      <div class="stat-card-value">4</div>
      <div class="stat-card-trend down">2 critical items</div>
    </div>

    <div class="stat-card delivery">
      <div class="stat-card-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/>
          <path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/>
          <circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>
        </svg>
      </div>
      <div class="stat-card-label">Next Delivery</div>
      <div class="stat-card-value" style="font-size: var(--text-xl);">~1 hour</div>
      <div class="status-pill in-transit">In Transit</div>
    </div>
  `;
  container.appendChild(statsRow);

  // Animate revenue counter
  setTimeout(() => {
    const revenueEl = document.getElementById('stat-revenue');
    if (revenueEl) {
      const val = Math.round(todaySales);
      animateValue(revenueEl, 0, val, 1500);
      setTimeout(() => {
        revenueEl.textContent = formatCurrency(todaySales);
      }, 1600);
    }
  }, 300);

  // === MAIN GRID (Chart + Map) ===
  const mainGrid = document.createElement('div');
  mainGrid.className = 'grid grid-2-1 animate-fade-in-up stagger-2';
  mainGrid.style.marginTop = 'var(--space-6)';

  // Sales Chart
  const chartCard = document.createElement('div');
  chartCard.className = 'card';
  chartCard.innerHTML = `
    <div class="card-header">
      <div>
        <div class="card-title">Sales Overview</div>
        <div class="card-subtitle">Last 7 days revenue</div>
      </div>
      <div class="tabs" style="border: none; padding: 0;">
        <button class="tab active" style="font-size: var(--text-xs);">Week</button>
        <button class="tab" style="font-size: var(--text-xs);">Month</button>
      </div>
    </div>
    <div class="chart-container">
      <canvas id="sales-chart"></canvas>
    </div>
  `;
  mainGrid.appendChild(chartCard);

  // Map Widget + Safety
  const mapCard = document.createElement('div');
  mapCard.className = 'card';
  mapCard.innerHTML = `
    <div class="card-header">
      <div>
        <div class="card-title">Nearby Suppliers</div>
        <div class="card-subtitle">Within 20km radius</div>
      </div>
    </div>
    <div class="map-widget" id="dashboard-map"></div>
    <div class="safety-indicator" style="margin-top: var(--space-4);">
      <div class="safety-score moderate">72</div>
      <div class="safety-details">
        <h4>Safety Index: Moderate</h4>
        <p>2 alerts in your area this week. Stay vigilant.</p>
      </div>
    </div>
  `;
  mainGrid.appendChild(mapCard);
  container.appendChild(mainGrid);

  // === PHASE 2: TRUST-BASED DIGITIZATION GRID (BNPL & VAS) ===
  const uniqueDays = new Set(liveSalesRecords.map(s => new Date(s.date).toDateString())).size;
  const avgDailySales = liveSalesRecords.reduce((sum, s) => sum + s.total, 0) / Math.max(1, uniqueDays);
  const creditLimit = Math.floor(avgDailySales * 5);

  const trustGrid = document.createElement('div');
  trustGrid.className = 'grid grid-2 animate-fade-in-up stagger-3';
  trustGrid.style.marginTop = 'var(--space-6)';
  
  // BNPL Nano-Financing Widget
  const bnplCard = document.createElement('div');
  bnplCard.className = 'card';
  bnplCard.style.background = 'linear-gradient(145deg, var(--surface-1), rgba(245, 166, 35, 0.05))';
  bnplCard.innerHTML = `
    <div class="card-header">
      <div class="card-title">mARK Nano-Financing (BNPL)</div>
      <span class="badge badge-success">Pre-Approved</span>
    </div>
    <div style="display: flex; gap: var(--space-4); align-items: center; margin-bottom: var(--space-4);">
      <div style="flex: 1;">
        <div style="font-size: var(--text-xs); color: var(--text-tertiary); margin-bottom: var(--space-1);">Restock Credit Limit</div>
        <div style="font-size: var(--text-3xl); font-weight: var(--font-extrabold); color: var(--color-primary-400); font-family: var(--font-heading);">
          ${formatCurrency(creditLimit)}
        </div>
      </div>
      <div style="flex: 1; border-left: 1px solid var(--border-subtle); padding-left: var(--space-4);">
        <div style="font-size: var(--text-xs); color: var(--text-tertiary); margin-bottom: var(--space-1);">AI Analysis</div>
        <div style="font-size: var(--text-sm); color: var(--text-secondary);">
          Based on your daily sales volume of <strong>${formatCurrency(avgDailySales)}</strong> and 100% repayment rate.
        </div>
      </div>
    </div>
    <div style="display: flex; gap: var(--space-3);">
      <button class="btn btn-primary" onclick="window.location.href='./marketplace.html'" style="flex: 1;">Buy Stock on Credit</button>
      <button class="btn btn-secondary" onclick="window.location.href='./business.html'" style="flex: 1;">View Terms</button>
    </div>
  `;
  trustGrid.appendChild(bnplCard);

  // VAS Integration (Flash Mock)
  const vasCard = document.createElement('div');
  vasCard.className = 'card';
  vasCard.innerHTML = `
    <div class="card-header">
      <div class="card-title">Value Added Services (Flash API)</div>
      <span class="badge badge-info">Earn 5% Comm.</span>
    </div>
    <div class="quick-actions" style="grid-template-columns: repeat(3, 1fr);">
      <button class="quick-action-btn" id="btn-vas-airtime">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
        <span>Airtime/Data</span>
      </button>
      <button class="quick-action-btn" id="btn-vas-elec">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
        <span>Electricity</span>
      </button>
      <button class="quick-action-btn" id="btn-vas-dstv">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="15" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/></svg>
        <span>DStv</span>
      </button>
    </div>
  `;
  trustGrid.appendChild(vasCard);
  container.appendChild(trustGrid);

  // === ENTREPRENEUR ENGAGEMENT WIDGETS ===
  await buildEntrepreneurWidgets(container, user, profile, liveSalesRecords);

  // === BOTTOM GRID (Orders + Actions + Low Stock) ===
  const bottomGrid = document.createElement('div');
  bottomGrid.className = 'grid grid-3 animate-fade-in-up stagger-4';
  bottomGrid.style.marginTop = 'var(--space-6)';

  // Recent Orders
  const ordersCard = document.createElement('div');
  ordersCard.className = 'card';
  ordersCard.innerHTML = `
    <div class="card-header">
      <div class="card-title">Recent Orders</div>
      <a href="./orders.html" class="btn btn-ghost btn-sm">View All</a>
    </div>
    <div class="recent-orders-list">
      ${orders.slice(0, 4).map(order => `
        <div class="order-item">
          <div class="order-info">
            <div class="order-id">${order.id}</div>
            <div class="order-supplier">${order.supplierName}</div>
          </div>
          <div>
            <div class="order-amount">${formatCurrency(order.totalAmount)}</div>
            <div class="order-time">${timeAgo(order.createdAt)}</div>
          </div>
          <span class="status-pill ${order.status.replace('_', '-')}">${order.status.replace('_', ' ')}</span>
        </div>
      `).join('')}
    </div>
  `;
  bottomGrid.appendChild(ordersCard);

  // Quick Actions
  const actionsCard = document.createElement('div');
  actionsCard.className = 'card';
  actionsCard.innerHTML = `
    <div class="card-header">
      <div class="card-title">Quick Actions</div>
    </div>
    <div class="quick-actions">
      <button class="quick-action-btn" onclick="window.location.href='./marketplace.html'">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>
          <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
        </svg>
        <span>Reorder Staples</span>
      </button>
      <button class="quick-action-btn" onclick="window.location.href='./inventory.html'">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M16.5 9.4 7.55 4.24"/>
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
          <polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" x2="12" y1="22.08" y2="12"/>
        </svg>
        <span>Check Stock</span>
      </button>
      <button class="quick-action-btn" id="btn-flag-alert">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/>
          <line x1="4" x2="4" y1="22" y2="15"/>
        </svg>
        <span>Flag Alert</span>
      </button>
      <button class="quick-action-btn" onclick="window.location.href='./business.html'">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
        </svg>
        <span>Log Sale</span>
      </button>
    </div>
  `;
  bottomGrid.appendChild(actionsCard);

  // Low Stock Alerts
  const stockCard = document.createElement('div');
  stockCard.className = 'card';
  stockCard.innerHTML = `
    <div class="card-header">
      <div class="card-title">Low Stock Alerts</div>
      <a href="./inventory.html" class="btn btn-ghost btn-sm">Manage</a>
    </div>
    <div class="low-stock-list">
      <div class="low-stock-item critical">
        <span class="low-stock-icon">🍞</span>
        <div class="low-stock-info">
          <div class="low-stock-name">Albany White Bread</div>
          <div class="low-stock-qty">2 left (threshold: 10)</div>
        </div>
        <button class="low-stock-action" onclick="window.location.href='./marketplace.html'">Reorder</button>
      </div>
      <div class="low-stock-item critical">
        <span class="low-stock-icon">🥛</span>
        <div class="low-stock-info">
          <div class="low-stock-name">Clover Fresh Milk 2L</div>
          <div class="low-stock-qty">3 left (threshold: 8)</div>
        </div>
        <button class="low-stock-action" onclick="window.location.href='./marketplace.html'">Reorder</button>
      </div>
      <div class="low-stock-item">
        <span class="low-stock-icon">🥤</span>
        <div class="low-stock-info">
          <div class="low-stock-name">Coca-Cola 2L</div>
          <div class="low-stock-qty">5 left (threshold: 12)</div>
        </div>
        <button class="low-stock-action" onclick="window.location.href='./marketplace.html'">Reorder</button>
      </div>
      <div class="low-stock-item">
        <span class="low-stock-icon">🧂</span>
        <div class="low-stock-info">
          <div class="low-stock-name">Selati White Sugar 2.5kg</div>
          <div class="low-stock-qty">4 left (threshold: 6)</div>
        </div>
        <button class="low-stock-action" onclick="window.location.href='./marketplace.html'">Reorder</button>
      </div>
    </div>
  `;
  bottomGrid.appendChild(stockCard);
  container.appendChild(bottomGrid);

  // === INITIALIZE CHARTS ===
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const salesData = [1245.50, 987.30, 1562.80, 890.20, 1380.45, 1750.90, todaySales || 831.66];
  createSalesChart('sales-chart', days, salesData);

  // === INITIALIZE MAP ===
  try {
    const liveSuppliers = await loadSuppliers();
    const map = await initMap('dashboard-map', { zoom: 11 });
    addSupplierMarkers(map, liveSuppliers.slice(0, 5));
    addSafetyOverlay(map, safetyReports.slice(0, 3));
  } catch (err) {
    console.warn('Map failed to load:', err);
  }

  // === FLAG ALERT BUTTON ===
  document.getElementById('btn-flag-alert')?.addEventListener('click', () => {
    showToast({
      title: 'Alert System',
      message: 'Safety alert feature — navigate to Community to flag an alert.',
      type: 'info',
    });
  });

  // === VAS BUTTONS ===
  ['airtime', 'elec', 'dstv'].forEach(vas => {
    document.getElementById(`btn-vas-${vas}`)?.addEventListener('click', () => {
      showToast({
        title: 'Flash API Integration',
        message: 'VAS terminal opening. This simulates selling ' + vas + ' via Flash API.',
        type: 'success',
      });
    });
  });

  // Welcome toast
  setTimeout(() => {
    showToast({
      title: 'Welcome Back!',
      message: `Hello ${user.ownerName.split(' ')[0]}, you're logged into ${user.businessName}.`,
      type: 'info',
      duration: 6000,
    });
  }, 2000);
}
