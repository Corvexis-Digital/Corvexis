// ============================================
// mARK App Initialization
// ============================================

import { renderSidebar } from './components/sidebar.js';
import { renderHeader, renderGreeting } from './components/header.js';

/**
 * Initialize an app page with sidebar and header
 * @param {object} options - { pageId, pageTitle, breadcrumbs, showGreeting, user }
 *   user = { ownerName, businessName, avatar, ... } from Supabase profile via getDefaultUser()
 */
export function initPage({ pageId, pageTitle, breadcrumbs = [], showGreeting = false, user = null }) {
  const app = document.getElementById('app');
  if (!app) return;

  // Render sidebar with real user data
  renderSidebar(pageId, user);

  // Create main content wrapper
  const mainContent = document.createElement('div');
  mainContent.className = 'main-content';

  // Render header with real user data
  const header = renderHeader(pageTitle, breadcrumbs, user);
  mainContent.appendChild(header);

  // Page content area
  const pageContent = document.createElement('div');
  pageContent.className = 'page-content';
  pageContent.id = 'page-content';

  // Optional greeting
  if (showGreeting && user) {
    pageContent.appendChild(renderGreeting(user));
  }

  mainContent.appendChild(pageContent);
  app.appendChild(mainContent);

  return pageContent;
}
