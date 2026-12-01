// ============================================
// mARK Constants
// ============================================

export const APP_NAME = 'mARK';
export const APP_TAGLINE = 'Market Access & Retail Knowledge';
export const APP_VERSION = '1.0.0';

// Default map center (Soshanguve, Tshwane)
export const MAP_CENTER = { lat: -25.5346, lng: 28.0904 };
export const MAP_ZOOM = 12;

// Currency
export const CURRENCY = 'ZAR';
export const CURRENCY_SYMBOL = 'R';

// Status labels
export const ORDER_STATUSES = {
  placed: { label: 'Placed', color: 'info' },
  confirmed: { label: 'Confirmed', color: 'warning' },
  in_transit: { label: 'In Transit', color: 'primary' },
  delivered: { label: 'Delivered', color: 'success' },
  cancelled: { label: 'Cancelled', color: 'danger' },
};

// Product categories with icons
export const CATEGORIES = {
  staples: { label: 'Staples', icon: 'wheat', color: '#f5a623' },
  beverages: { label: 'Beverages', icon: 'cup-soda', color: '#4ea8de' },
  snacks: { label: 'Snacks', icon: 'cookie', color: '#e07a5f' },
  dairy: { label: 'Dairy', icon: 'milk', color: '#f0f0f5' },
  household: { label: 'Household', icon: 'home', color: '#2d6a4f' },
  personal: { label: 'Personal Care', icon: 'sparkles', color: '#a855f7' },
  airtime: { label: 'Airtime & Data', icon: 'smartphone', color: '#22c55e' },
  bakery: { label: 'Bakery', icon: 'sandwich', color: '#d97706' },
  frozen: { label: 'Frozen Foods', icon: 'snowflake', color: '#06b6d4' },
  cleaning: { label: 'Cleaning', icon: 'spray-can', color: '#3b82f6' },
};

// Severity levels for alerts
export const SEVERITY = {
  low: { label: 'Low', color: '#22c55e' },
  medium: { label: 'Medium', color: '#f59e0b' },
  high: { label: 'High', color: '#ef4444' },
  critical: { label: 'Critical', color: '#dc2626' },
};

// Navigation items
export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard', href: '/dashboard.html', section: 'main' },
  { id: 'marketplace', label: 'Marketplace', icon: 'store', href: '/marketplace.html', section: 'main' },
  { id: 'inventory', label: 'Inventory', icon: 'package', href: '/inventory.html', section: 'main' },
  { id: 'orders', label: 'Orders', icon: 'shopping-cart', href: '/orders.html', badge: 2, section: 'main' },
  { id: 'logistics', label: 'Delivery Pooling', icon: 'truck', href: '/logistics.html', section: 'main' },
  { id: 'community', label: 'Community', icon: 'users', href: '/community.html', badge: 3, section: 'social' },
  { id: 'business', label: 'Business Tools', icon: 'calculator', href: '/business.html', section: 'tools' },
  { id: 'compliance', label: 'Compliance Tracker', icon: 'file-text', href: '/compliance.html', section: 'tools' },
  { id: 'academy', label: 'Corvexis Academy', icon: 'graduation-cap', href: '#', section: 'tools' },
];

/**
 * Default user shell — only used as a visual fallback when profile
 * fetch fails AFTER auth has already been confirmed.
 * Real user data comes from Supabase via auth.js.
 */
export function getDefaultUser(profile = {}) {
  return {
    id: profile.id || '',
    role: profile.role || 'retailer',
    businessName: profile.business_name || 'My Business',
    ownerName: profile.owner_name || 'User',
    phone: profile.phone || '',
    email: profile.email || '',
    location: { lat: -25.5346, lng: 28.0904 },
    address: profile.address || '',
    trustScore: profile.trust_score ?? 50,
    isVerified: profile.is_verified ?? false,
    cipcRegistered: profile.cipc_registered ?? false,
    avatar: profile.avatar || '#e07a5f',
    joinedDate: profile.created_at || new Date().toISOString(),
  };
}

/**
 * Default current user — used by pages (marketplace, logistics) that
 * need a user object for distance calculations and display but don't
 * yet gate behind requireAuth().  Mirrors getDefaultUser() shape.
 */
export const CURRENT_USER = getDefaultUser();

// Chart colors
export const CHART_COLORS = {
  primary: '#f5a623',
  secondary: '#e07a5f',
  accent: '#2d6a4f',
  info: '#4ea8de',
  success: '#22c55e',
  warning: '#f59e0b',
  danger: '#ef4444',
  grid: 'rgba(255, 255, 255, 0.06)',
  text: '#a0a0b5',
};
