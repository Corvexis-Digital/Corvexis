// ============================================
// mARK Map Component (Leaflet + OpenStreetMap)
// ============================================

import { MAP_CENTER, MAP_ZOOM } from '../utils/constants.js';
import { formatDistance, calculateDistance } from '../utils/helpers.js';

/**
 * Initialize a Leaflet map
 * @param {string} containerId - DOM element ID
 * @param {object} options - { center, zoom, height }
 */
export function initMap(containerId, options = {}) {
  const { center = MAP_CENTER, zoom = MAP_ZOOM } = options;

  // Ensure Leaflet CSS is loaded
  if (!document.getElementById('leaflet-css')) {
    const link = document.createElement('link');
    link.id = 'leaflet-css';
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);
  }

  return new Promise((resolve) => {
    // Load Leaflet JS if not already loaded
    if (window.L) {
      const map = createMap(containerId, center, zoom);
      resolve(map);
    } else {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => {
        const map = createMap(containerId, center, zoom);
        resolve(map);
      };
      document.head.appendChild(script);
    }
  });
}

function createMap(containerId, center, zoom) {
  const map = L.map(containerId, {
    center: [center.lat, center.lng],
    zoom: zoom,
    zoomControl: true,
    attributionControl: true,
  });

  // Dark-themed tile layer
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 19,
  }).addTo(map);

  return map;
}

/**
 * Add supplier markers to the map
 */
export function addSupplierMarkers(map, suppliers, userLocation = MAP_CENTER) {
  const markers = [];

  suppliers.forEach(supplier => {
    const distance = calculateDistance(
      userLocation.lat, userLocation.lng,
      supplier.location.lat, supplier.location.lng
    );

    const markerColor = supplier.isVerified ? '#f5a623' : '#6b6b80';

    const icon = L.divIcon({
      className: 'custom-marker',
      html: `
        <div style="
          width: 32px;
          height: 32px;
          background: ${markerColor};
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 3px solid rgba(255,255,255,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.4);
        ">
          <span style="
            transform: rotate(45deg);
            font-size: 14px;
            font-weight: bold;
            color: white;
          ">🏪</span>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    });

    const marker = L.marker(
      [supplier.location.lat, supplier.location.lng],
      { icon }
    ).addTo(map);

    const popupContent = `
      <div style="font-family: 'Outfit', sans-serif; min-width: 200px;">
        <h4 style="margin: 0 0 4px; font-size: 14px; font-weight: 700; color: #333;">
          ${supplier.businessName}
        </h4>
        <p style="margin: 0 0 8px; font-size: 12px; color: #666;">
          ${supplier.address}
        </p>
        <div style="display: flex; gap: 8px; margin-bottom: 8px;">
          <span style="background: #f0f0f0; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600;">
            ⭐ ${supplier.rating}
          </span>
          <span style="background: #f0f0f0; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600;">
            📍 ${formatDistance(distance)}
          </span>
          ${supplier.isVerified ? '<span style="background: #dcfce7; color: #16a34a; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600;">✓ Verified</span>' : ''}
        </div>
        <p style="margin: 0; font-size: 11px; color: #888;">
          ${supplier.categories.join(' • ')}
        </p>
      </div>
    `;

    marker.bindPopup(popupContent);
    markers.push(marker);
  });

  // Add user location marker
  const userIcon = L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        width: 20px;
        height: 20px;
        background: #4ea8de;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 0 0 4px rgba(78, 168, 222, 0.3), 0 2px 8px rgba(0,0,0,0.3);
      "></div>
    `,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });

  L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
    .addTo(map)
    .bindPopup('<strong style="font-family: Outfit, sans-serif;">📍 Your Shop</strong>');

  return markers;
}

/**
 * Add safety heatmap overlay
 */
export function addSafetyOverlay(map, reports) {
  reports.forEach(report => {
    const colors = {
      low: '#22c55e',
      medium: '#f59e0b',
      high: '#ef4444',
      critical: '#dc2626',
    };

    const color = colors[report.severity] || '#f59e0b';
    const radius = report.severity === 'critical' ? 400 : report.severity === 'high' ? 300 : 200;

    L.circle([report.location.lat, report.location.lng], {
      color: color,
      fillColor: color,
      fillOpacity: 0.15,
      radius: radius,
      weight: 1,
    }).addTo(map).bindPopup(`
      <div style="font-family: 'Outfit', sans-serif;">
        <strong style="color: ${color};">⚠️ ${report.type}</strong>
        <p style="margin: 4px 0 0; font-size: 12px; color: #666;">${report.description}</p>
      </div>
    `);
  });
}
