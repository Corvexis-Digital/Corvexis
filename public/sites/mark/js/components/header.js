// ============================================
// mARK Header Component
// ============================================

import { openMobileSidebar } from './sidebar.js';
import { getGreeting } from '../utils/helpers.js';
import { logout } from '../utils/auth.js';

/**
 * Render the main header
 * @param {string} title
 * @param {Array} breadcrumbs
 * @param {object|null} user - { ownerName, businessName, avatar, ... }
 */
export function renderHeader(title, breadcrumbs = [], user = null) {
  const header = document.createElement('header');
  header.className = 'main-header';

  const breadcrumbHtml = breadcrumbs.length > 0
    ? `<div class="header-breadcrumb">
        <a href="./dashboard.html">Home</a>
        ${breadcrumbs.map(b => `<span class="separator">/</span><span>${b}</span>`).join('')}
      </div>`
    : '';

  header.innerHTML = `
    <div class="header-left">
      <button class="mobile-menu-toggle" id="mobile-menu-toggle" aria-label="Open menu">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="4" x2="20" y1="12" y2="12"/>
          <line x1="4" x2="20" y1="6" y2="6"/>
          <line x1="4" x2="20" y1="18" y2="18"/>
        </svg>
      </button>
      <div>
        <h1 class="header-title">${title}</h1>
        ${breadcrumbHtml}
      </div>
    </div>
    <div class="header-right">
      <div class="header-search search-input-wrapper">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"/>
          <path d="m21 21-4.3-4.3"/>
        </svg>
        <input type="text" class="form-input" placeholder="Search products, suppliers..." id="global-search" />
      </div>

      <button class="notification-bell" id="notification-bell" aria-label="Notifications">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
        </svg>
        <span class="dot"></span>
      </button>

      <button class="notification-bell" id="whatsapp-btn" aria-label="WhatsApp Orders" data-tooltip="WhatsApp Orders">
        <svg viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
        </svg>
      </button>

      <button class="header-logout-btn" id="header-logout" aria-label="Log Out" title="Log Out">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
          <polyline points="16 17 21 12 16 7"/>
          <line x1="21" x2="9" y1="12" y2="12"/>
        </svg>
      </button>
    </div>
  `;

  // Mobile menu toggle
  header.querySelector('#mobile-menu-toggle').addEventListener('click', openMobileSidebar);

  // Logout button
  header.querySelector('#header-logout')?.addEventListener('click', async () => {
    await logout();
  });

  return header;
}

/**
 * Render greeting sub-header
 * @param {object|null} user - { ownerName, businessName, ... }
 */
export function renderGreeting(user = null) {
  const displayName = user?.ownerName?.split(' ')[0] || 'there';
  const displayBusiness = user?.businessName || 'your business';
  const greeting = document.createElement('div');
  greeting.className = 'page-greeting animate-fade-in-up';
  greeting.innerHTML = `
    <h2 style="font-size: var(--text-2xl); margin-bottom: var(--space-1);">
      ${getGreeting()}, ${displayName} 👋
    </h2>
    <p style="font-size: var(--text-sm);">Here's what's happening with ${displayBusiness} today.</p>
  `;
  return greeting;
}
