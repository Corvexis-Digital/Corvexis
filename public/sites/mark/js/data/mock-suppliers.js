import { supabase } from '../utils/supabase.js';

// ============================================
// mARK Suppliers Data
// ============================================

// Static fallback — always available immediately
export const staticSuppliers = [
  {
    id: 'sup-001',
    businessName: 'Tshwane Cash & Carry',
    ownerName: 'Johannes Mokoena',
    phone: '+27 12 345 6789',
    email: 'info@tshwanecnc.co.za',
    location: { lat: -25.5346, lng: 28.0904 },
    address: '123 Madiba St, Soshanguve Block H',
    trustScore: 92,
    isVerified: true,
    cipcRegistered: true,
    role: 'supplier',
    categories: ['Staples', 'Beverages', 'Snacks', 'Household'],
    deliveryRadius: 15,
    deliveryFee: 50,
    minOrder: 500,
    paymentMethods: ['Cash', 'EFT', 'Mobile Money'],
    operatingHours: { open: '06:00', close: '18:00' },
    rating: 4.7,
    totalOrders: 1284,
    avatar: '#2d6a4f',
    description: 'Largest cash & carry in Soshanguve with 15+ years experience.',
  },
  {
    id: 'sup-002',
    businessName: 'Mabopane Wholesale Hub',
    ownerName: 'Thandi Nkosi',
    phone: '+27 12 456 7890',
    email: 'orders@mabopanewh.co.za',
    location: { lat: -25.4960, lng: 28.0820 },
    address: '45 Market Avenue, Mabopane',
    trustScore: 88,
    isVerified: true,
    cipcRegistered: true,
    role: 'supplier',
    categories: ['Staples', 'Dairy', 'Frozen Foods'],
    deliveryRadius: 20,
    deliveryFee: 65,
    minOrder: 400,
    paymentMethods: ['Cash', 'EFT'],
    operatingHours: { open: '07:00', close: '17:00' },
    rating: 4.5,
    totalOrders: 876,
    avatar: '#e07a5f',
    description: 'Specialising in fresh produce and dairy for spaza shops.',
  },
  {
    id: 'sup-003',
    businessName: 'GaRankuwa Fresh Depot',
    ownerName: 'Sipho Dlamini',
    phone: '+27 12 567 8901',
    email: 'supply@garankuwafresh.co.za',
    location: { lat: -25.6010, lng: 27.9870 },
    address: '78 Industrial Rd, Ga-Rankuwa',
    trustScore: 95,
    isVerified: true,
    cipcRegistered: true,
    role: 'supplier',
    categories: ['Staples', 'Beverages', 'Bakery'],
    deliveryRadius: 25,
    deliveryFee: 60,
    minOrder: 600,
    paymentMethods: ['Cash', 'EFT', 'Mobile Money'],
    operatingHours: { open: '05:30', close: '19:00' },
    rating: 4.9,
    totalOrders: 2341,
    avatar: '#4ea8de',
    description: 'Premium wholesale for bakeries and spaza shops. Early morning deliveries.',
  },
  {
    id: 'sup-004',
    businessName: 'Pretoria North Distributors',
    ownerName: 'Ahmed Hassan',
    phone: '+27 12 678 9012',
    email: 'sales@ptanorth.co.za',
    location: { lat: -25.6890, lng: 28.0650 },
    address: '200 Boom St, Pretoria North',
    trustScore: 82,
    isVerified: true,
    cipcRegistered: true,
    role: 'supplier',
    categories: ['Beverages', 'Snacks', 'Personal Care'],
    deliveryRadius: 18,
    deliveryFee: 80,
    minOrder: 350,
    paymentMethods: ['Cash', 'EFT'],
    operatingHours: { open: '08:00', close: '17:30' },
    rating: 4.3,
    totalOrders: 654,
    avatar: '#f5a623',
    description: 'Wide selection of beverages and snacks at competitive prices.',
  },
  {
    id: 'sup-005',
    businessName: 'Mamelodi Mega Wholesale',
    ownerName: 'David Mokgope',
    phone: '+27 12 890 1234',
    email: 'info@mamelodiMW.co.za',
    location: { lat: -25.7170, lng: 28.3520 },
    address: '56 Tsamaya Rd, Mamelodi West',
    trustScore: 90,
    isVerified: true,
    cipcRegistered: true,
    role: 'supplier',
    categories: ['Staples', 'Household', 'Cleaning'],
    deliveryRadius: 30,
    deliveryFee: 70,
    minOrder: 500,
    paymentMethods: ['Cash', 'EFT', 'Mobile Money'],
    operatingHours: { open: '06:00', close: '18:00' },
    rating: 4.6,
    totalOrders: 1102,
    avatar: '#2d6a4f',
    description: 'Serving Mamelodi and surrounding areas. Specialises in household goods.',
  },
];

// Live export — starts as static, upgraded by loadSuppliers()
export let suppliers = [...staticSuppliers];

/**
 * Load suppliers from Supabase. Call this from pages that need live data.
 */
export async function loadSuppliers() {
  try {
    const { data, error } = await supabase.from('users').select('*').eq('role', 'supplier');
    if (error) throw error;

    if (data && data.length > 0) {
      suppliers = data.map((user, i) => ({
        id: user.id,
        businessName: user.business_name,
        ownerName: user.owner_name,
        phone: user.phone,
        email: user.email,
        location: { lat: -25.5346 + (i * 0.03 - 0.06), lng: 28.0904 + (i * 0.04 - 0.08) },
        address: user.address,
        trustScore: user.trust_score,
        isVerified: user.is_verified,
        cipcRegistered: user.cipc_registered,
        role: 'supplier',
        categories: ['Staples', 'Beverages', 'Snacks'],
        deliveryRadius: 15 + i * 2,
        deliveryFee: 50 + i * 10,
        minOrder: 300 + i * 50,
        paymentMethods: ['Cash', 'EFT', 'Mobile Money'],
        operatingHours: { open: '06:00', close: '18:00' },
        rating: Math.min(5.0, 4.0 + (user.trust_score / 100)),
        totalOrders: 500 + i * 150,
        avatar: ['#2d6a4f', '#e07a5f', '#4ea8de', '#f5a623'][i % 4],
        description: 'Verified supplier on the mARK platform.',
      }));
    }
  } catch (err) {
    console.warn('Supabase suppliers fetch failed, using static fallback:', err.message);
  }
  return suppliers;
}



// Transport operators (bakkies)
export const transporters = [
  {
    id: 'trans-001',
    name: 'Lucky\'s Bakkie Services',
    phone: '+27 73 456 7890',
    vehicle: 'Toyota Hilux',
    capacity: '1 ton',
    location: { lat: -25.5400, lng: 28.0850 },
    available: true,
    rating: 4.5,
    pricePerKm: 8.50,
    avatar: '#f5a623'
  },
  {
    id: 'trans-002',
    name: 'Bongani Transport',
    phone: '+27 82 567 8901',
    vehicle: 'Nissan NP200',
    capacity: '800kg',
    location: { lat: -25.5100, lng: 28.1100 },
    available: true,
    rating: 4.2,
    pricePerKm: 7.00,
    avatar: '#2d6a4f'
  },
  {
    id: 'trans-003',
    name: 'Speedy Delivery SA',
    phone: '+27 61 678 9012',
    vehicle: 'Hyundai H100',
    capacity: '1.5 ton',
    location: { lat: -25.6200, lng: 28.0500 },
    available: false,
    rating: 4.7,
    pricePerKm: 10.00,
    avatar: '#4ea8de'
  }
];

export default suppliers;
