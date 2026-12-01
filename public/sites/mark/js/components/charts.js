// ============================================
// mARK Charts Component (Chart.js)
// ============================================

import { Chart, registerables } from 'chart.js';
import { CHART_COLORS } from '../utils/constants.js';

Chart.register(...registerables);

// Global Chart.js defaults for mARK dark theme
Chart.defaults.color = CHART_COLORS.text;
Chart.defaults.borderColor = CHART_COLORS.grid;
Chart.defaults.font.family = "'Outfit', sans-serif";
Chart.defaults.font.size = 12;
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.pointStyle = 'circle';
Chart.defaults.plugins.legend.labels.padding = 16;
Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(22, 22, 31, 0.95)';
Chart.defaults.plugins.tooltip.titleColor = '#f0f0f5';
Chart.defaults.plugins.tooltip.bodyColor = '#a0a0b5';
Chart.defaults.plugins.tooltip.borderColor = 'rgba(255, 255, 255, 0.1)';
Chart.defaults.plugins.tooltip.borderWidth = 1;
Chart.defaults.plugins.tooltip.cornerRadius = 10;
Chart.defaults.plugins.tooltip.padding = 12;
Chart.defaults.elements.point.radius = 0;
Chart.defaults.elements.point.hoverRadius = 5;

/**
 * Create a sales trend line chart
 */
export function createSalesChart(canvasId, labels, data) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;

  return new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Revenue',
        data,
        borderColor: CHART_COLORS.primary,
        backgroundColor: createGradient(ctx, CHART_COLORS.primary),
        borderWidth: 2.5,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: CHART_COLORS.primary,
        pointBorderColor: '#16161f',
        pointBorderWidth: 2,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: 'index' },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `Revenue: R${ctx.parsed.y.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 11 } },
        },
        y: {
          grid: { color: CHART_COLORS.grid },
          ticks: {
            callback: (value) => `R${value >= 1000 ? (value / 1000).toFixed(1) + 'k' : value}`,
            font: { size: 11 },
          },
        },
      },
    },
  });
}

/**
 * Create a category breakdown donut chart
 */
export function createCategoryChart(canvasId, labels, data, colors) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;

  return new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors || [
          CHART_COLORS.primary,
          CHART_COLORS.secondary,
          CHART_COLORS.accent,
          CHART_COLORS.info,
          CHART_COLORS.success,
          CHART_COLORS.warning,
        ],
        borderWidth: 0,
        hoverOffset: 8,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      plugins: {
        legend: {
          position: 'right',
          labels: {
            padding: 12,
            font: { size: 11 },
          },
        },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
              const pct = ((ctx.parsed / total) * 100).toFixed(1);
              return `${ctx.label}: R${ctx.parsed.toLocaleString('en-ZA')} (${pct}%)`;
            },
          },
        },
      },
    },
  });
}

/**
 * Create a bar chart for stock levels or order comparison
 */
export function createBarChart(canvasId, labels, datasets) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;

  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: datasets.map((ds, i) => ({
        label: ds.label,
        data: ds.data,
        backgroundColor: ds.color || [CHART_COLORS.primary, CHART_COLORS.accent, CHART_COLORS.info][i],
        borderRadius: 6,
        borderSkipped: false,
        barPercentage: 0.6,
        categoryPercentage: 0.8,
      })),
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: 'index' },
      plugins: {
        legend: {
          display: datasets.length > 1,
        },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: R${ctx.parsed.y.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 11 } },
        },
        y: {
          grid: { color: CHART_COLORS.grid },
          ticks: {
            callback: (value) => `R${value >= 1000 ? (value / 1000).toFixed(1) + 'k' : value}`,
            font: { size: 11 },
          },
        },
      },
    },
  });
}

/**
 * Create a profit/loss area chart
 */
export function createPnLChart(canvasId, labels, revenue, expenses) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;

  return new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Revenue',
          data: revenue,
          borderColor: CHART_COLORS.success,
          backgroundColor: createGradient(ctx, CHART_COLORS.success),
          borderWidth: 2,
          fill: true,
          tension: 0.4,
        },
        {
          label: 'Expenses',
          data: expenses,
          borderColor: CHART_COLORS.danger,
          backgroundColor: createGradient(ctx, CHART_COLORS.danger, 0.05),
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          borderDash: [5, 5],
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: 'index' },
      plugins: {
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: R${ctx.parsed.y.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
        },
        y: {
          grid: { color: CHART_COLORS.grid },
          ticks: {
            callback: (value) => `R${value >= 1000 ? (value / 1000).toFixed(1) + 'k' : value}`,
          },
        },
      },
    },
  });
}

/**
 * Create a gradient fill for charts
 */
function createGradient(ctx, color, maxOpacity = 0.15) {
  const canvas = ctx instanceof HTMLCanvasElement ? ctx : ctx.canvas;
  const gradient = canvas.getContext('2d').createLinearGradient(0, 0, 0, canvas.height || 300);
  gradient.addColorStop(0, hexToRgba(color, maxOpacity));
  gradient.addColorStop(1, hexToRgba(color, 0));
  return gradient;
}

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
