// ============================================
// mARK Mock Products Data
// South African FMCG Product Catalog
// ============================================

import { supabase } from '../utils/supabase.js';

export const categories = [
  { id: 'staples', name: 'Staples', icon: 'wheat', color: '#f5a623' },
  { id: 'beverages', name: 'Beverages', icon: 'cup-soda', color: '#4ea8de' },
  { id: 'snacks', name: 'Snacks', icon: 'cookie', color: '#e07a5f' },
  { id: 'dairy', name: 'Dairy', icon: 'milk', color: '#f0f0f5' },
  { id: 'household', name: 'Household', icon: 'home', color: '#2d6a4f' },
  { id: 'personal', name: 'Personal Care', icon: 'sparkles', color: '#a855f7' },
  { id: 'airtime', name: 'Airtime & Data', icon: 'smartphone', color: '#22c55e' },
  { id: 'bakery', name: 'Bakery', icon: 'croissant', color: '#d97706' },
  { id: 'frozen', name: 'Frozen Foods', icon: 'snowflake', color: '#06b6d4' },
  { id: 'cleaning', name: 'Cleaning', icon: 'spray-can', color: '#3b82f6' },
];

// Static fallback catalog — always available instantly
export const staticProducts = [
  { id: 'p-001', name: 'Albany Superior White Bread', category: 'staples', unit: 'loaf', wholesalePrice: 14.50, retailPrice: 19.99, image: '🍞', margin: 28 },
  { id: 'p-002', name: 'Sasko Premium Maize Meal 2.5kg', category: 'staples', unit: 'bag', wholesalePrice: 29.90, retailPrice: 39.99, image: '🌽', margin: 25 },
  { id: 'p-003', name: 'White Star Super Maize 5kg', category: 'staples', unit: 'bag', wholesalePrice: 49.00, retailPrice: 64.99, image: '🌽', margin: 25 },
  { id: 'p-004', name: 'Tastic Rice 2kg', category: 'staples', unit: 'bag', wholesalePrice: 38.00, retailPrice: 49.99, image: '🍚', margin: 24 },
  { id: 'p-005', name: 'Sunfoil Cooking Oil 750ml', category: 'staples', unit: 'bottle', wholesalePrice: 32.00, retailPrice: 42.99, image: '🫗', margin: 26 },
  { id: 'p-006', name: 'Selati White Sugar 2.5kg', category: 'staples', unit: 'bag', wholesalePrice: 42.00, retailPrice: 54.99, image: '🧂', margin: 24 },
  { id: 'p-007', name: 'Lucky Star Pilchards 400g', category: 'staples', unit: 'can', wholesalePrice: 18.00, retailPrice: 23.99, image: '🐟', margin: 25 },
  { id: 'p-008', name: 'Iwisa Maize Meal 10kg', category: 'staples', unit: 'bag', wholesalePrice: 89.00, retailPrice: 114.99, image: '🌽', margin: 23 },
  { id: 'p-009', name: 'Coca-Cola 2L', category: 'beverages', unit: 'bottle', wholesalePrice: 16.50, retailPrice: 22.99, image: '🥤', margin: 28 },
  { id: 'p-010', name: 'Fanta Orange 2L', category: 'beverages', unit: 'bottle', wholesalePrice: 15.00, retailPrice: 20.99, image: '🍊', margin: 29 },
  { id: 'p-011', name: 'Stoney Ginger Beer 2L', category: 'beverages', unit: 'bottle', wholesalePrice: 15.50, retailPrice: 20.99, image: '🍺', margin: 26 },
  { id: 'p-012', name: 'Jive Cool Drink 1.5L', category: 'beverages', unit: 'bottle', wholesalePrice: 8.50, retailPrice: 11.99, image: '🧃', margin: 29 },
  { id: 'p-013', name: 'Rooibos Tea Bags (40s)', category: 'beverages', unit: 'box', wholesalePrice: 24.00, retailPrice: 31.99, image: '🍵', margin: 25 },
  { id: 'p-014', name: 'Ricoffy 250g', category: 'beverages', unit: 'jar', wholesalePrice: 45.00, retailPrice: 59.99, image: '☕', margin: 25 },
  { id: 'p-015', name: 'Simba Chips 125g', category: 'snacks', unit: 'bag', wholesalePrice: 11.00, retailPrice: 14.99, image: '🥔', margin: 27 },
  { id: 'p-016', name: 'NikNaks Cheese 135g', category: 'snacks', unit: 'bag', wholesalePrice: 9.50, retailPrice: 12.99, image: '🧀', margin: 27 },
  { id: 'p-017', name: 'Bakers Tennis Biscuits 200g', category: 'snacks', unit: 'pack', wholesalePrice: 14.00, retailPrice: 18.99, image: '🍪', margin: 26 },
  { id: 'p-018', name: 'Bar One 55g', category: 'snacks', unit: 'each', wholesalePrice: 8.00, retailPrice: 10.99, image: '🍫', margin: 27 },
  { id: 'p-019', name: 'Clover Fresh Milk 2L', category: 'dairy', unit: 'bottle', wholesalePrice: 28.00, retailPrice: 36.99, image: '🥛', margin: 24 },
  { id: 'p-020', name: 'Rainbow Chicken Eggs (6)', category: 'dairy', unit: 'tray', wholesalePrice: 22.00, retailPrice: 28.99, image: '🥚', margin: 24 },
  { id: 'p-021', name: 'Sunlight Dishwashing Liquid 750ml', category: 'household', unit: 'bottle', wholesalePrice: 26.00, retailPrice: 34.99, image: '🧴', margin: 26 },
  { id: 'p-022', name: 'Domestos Bleach 750ml', category: 'household', unit: 'bottle', wholesalePrice: 22.00, retailPrice: 28.99, image: '🧪', margin: 24 },
  { id: 'p-023', name: 'Surf Washing Powder 2kg', category: 'household', unit: 'box', wholesalePrice: 55.00, retailPrice: 72.99, image: '🧺', margin: 25 },
  { id: 'p-024', name: 'Vaseline Body Lotion 400ml', category: 'personal', unit: 'bottle', wholesalePrice: 38.00, retailPrice: 49.99, image: '🧴', margin: 24 },
  { id: 'p-025', name: 'Colgate Toothpaste 100ml', category: 'personal', unit: 'tube', wholesalePrice: 22.00, retailPrice: 28.99, image: '🦷', margin: 24 },
  { id: 'p-026', name: 'Lifebuoy Soap 175g', category: 'personal', unit: 'bar', wholesalePrice: 9.00, retailPrice: 11.99, image: '🧼', margin: 25 },
  { id: 'p-027', name: 'Vodacom Airtime R10', category: 'airtime', unit: 'voucher', wholesalePrice: 9.50, retailPrice: 10.00, image: '📱', margin: 5 },
  { id: 'p-028', name: 'MTN Airtime R29', category: 'airtime', unit: 'voucher', wholesalePrice: 27.50, retailPrice: 29.00, image: '📱', margin: 5 },
  { id: 'p-029', name: 'Cell C Data Bundle 1GB', category: 'airtime', unit: 'voucher', wholesalePrice: 14.00, retailPrice: 15.00, image: '📶', margin: 7 },
  { id: 'p-030', name: 'Blue Ribbon Brown Bread', category: 'bakery', unit: 'loaf', wholesalePrice: 13.00, retailPrice: 17.99, image: '🍞', margin: 28 },
  { id: 'p-031', name: 'Jeyes Fluid 500ml', category: 'cleaning', unit: 'bottle', wholesalePrice: 18.00, retailPrice: 23.99, image: '🧴', margin: 25 },
  { id: 'p-032', name: 'Doom Insect Spray 300ml', category: 'cleaning', unit: 'can', wholesalePrice: 32.00, retailPrice: 42.99, image: '🪲', margin: 26 },
];

// products export — starts as static, async loader upgrades it from Supabase
export let products = [...staticProducts];

/**
 * Load products from Supabase. Call this from pages that need live data.
 * Returns the products array (either from Supabase or the static fallback).
 */
export async function loadProducts() {
  try {
    const { data, error } = await supabase.from('products').select('*');
    if (error) throw error;

    if (data && data.length > 0) {
      products = data.map((p, i) => {
        const wholesalePrice = 10 + (i % 50);
        const retailPrice = wholesalePrice * 1.35;
        return {
          id: p.id,
          name: p.name,
          category: p.category,
          unit: p.unit || 'each',
          barcode: '600' + Math.floor(Math.random() * 10000000000),
          wholesalePrice,
          retailPrice: parseFloat(retailPrice.toFixed(2)),
          image: p.image_url || '📦',
          margin: Math.round(((retailPrice - wholesalePrice) / retailPrice) * 100),
        };
      });
    }
  } catch (err) {
    console.warn('Supabase products fetch failed, using static fallback:', err.message);
  }
  return products;
}


