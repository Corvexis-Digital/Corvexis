// ============================================
// mARK Entrepreneur Engagement Widgets
// ============================================
// Milestones, Growth Tracker, Tips, Community Rank

import { supabase } from '../utils/supabase.js';
import { formatCurrency } from '../utils/helpers.js';

// ── Milestone Definitions ──────────────────────────────────────
const MILESTONES = [
  {
    key: 'first_login',
    title: 'First Steps',
    description: 'Logged into mARK for the first time',
    icon: '🚀',
    autoCheck: () => true, // Always achieved if on dashboard
  },
  {
    key: 'profile_complete',
    title: 'Identity Set',
    description: 'Completed your business profile',
    icon: '🪪',
    autoCheck: (profile) => !!(profile.business_name && profile.phone && profile.address),
  },
  {
    key: 'cipc_registered',
    title: 'Legit Business',
    description: 'CIPC registered business',
    icon: '📋',
    autoCheck: (profile) => profile.cipc_registered === true,
  },
  {
    key: 'trust_80',
    title: 'Trusted Trader',
    description: 'Reached a trust score of 80+',
    icon: '⭐',
    autoCheck: (profile) => (profile.trust_score || 0) >= 80,
  },
  {
    key: 'first_order',
    title: 'First Order',
    description: 'Placed your first supplier order',
    icon: '📦',
    autoCheck: () => false, // Checked via DB
  },
  {
    key: 'ten_orders',
    title: 'Power Buyer',
    description: 'Placed 10+ supplier orders',
    icon: '🔥',
    autoCheck: () => false,
  },
  {
    key: 'first_sale',
    title: 'Cash Register',
    description: 'Logged your first sale',
    icon: '💰',
    autoCheck: () => false,
  },
  {
    key: 'week_streak',
    title: 'Consistency',
    description: 'Active for 7 consecutive days',
    icon: '🗓️',
    autoCheck: () => false,
  },
];

// ── Business Tips ──────────────────────────────────────────────
const BUSINESS_TIPS = [
  {
    title: 'Track Credit Customers',
    tip: 'Credit customers make up ~30% of spaza revenue. Use the Business Tools to log every credit sale and set reminders for repayment.',
    category: 'Finance',
    icon: '💳',
  },
  {
    title: 'CIPC Unlocks Financing',
    tip: 'Registering with CIPC can increase your mARK credit limit by up to 3x and helps you access government support programmes.',
    category: 'Compliance',
    icon: '📋',
  },
  {
    title: 'Bulk = Better Margins',
    tip: 'Buying in bulk from Cash & Carry suppliers typically saves 15-25% per unit. Pool orders with nearby shop owners to hit minimum order thresholds.',
    category: 'Procurement',
    icon: '📦',
  },
  {
    title: 'Peak Hours Matter',
    tip: 'Most spaza shops see 60% of daily sales between 6-9am and 4-7pm. Make sure your staples (bread, milk, maize) are stocked before these windows.',
    category: 'Operations',
    icon: '⏰',
  },
  {
    title: 'Diversify Revenue',
    tip: 'Selling airtime, electricity vouchers, and DStv via Flash API can add R500-R1500/month in commission income with zero stock risk.',
    category: 'Growth',
    icon: '📱',
  },
  {
    title: 'Know Your Numbers',
    tip: 'Track your daily sales for just one week and you\'ll discover which products generate the most profit — it\'s rarely what you expect.',
    category: 'Finance',
    icon: '📊',
  },
  {
    title: 'Safety in Numbers',
    tip: 'Join your local mARK community group. Shop owners who share safety alerts help reduce theft incidents by up to 40% in their area.',
    category: 'Community',
    icon: '🛡️',
  },
  {
    title: 'Delivery Pooling',
    tip: 'Share delivery costs with neighbouring shops. Pooled deliveries can cut transport expenses by 50% or more.',
    category: 'Logistics',
    icon: '🚛',
  },
  {
    title: 'Price Your Products Right',
    tip: 'Aim for a 25-35% markup on staples and 40-60% on snacks and cold drinks. Check competitor pricing weekly via the Marketplace.',
    category: 'Finance',
    icon: '🏷️',
  },
  {
    title: 'Build Your Trust Score',
    tip: 'A higher trust score unlocks better credit terms and priority supplier access. Complete orders on time and maintain your CIPC registration.',
    category: 'Growth',
    icon: '⭐',
  },
];

/**
 * Build all entrepreneur engagement widgets and append to container.
 */
export async function buildEntrepreneurWidgets(container, user, profile, salesRecords) {
  const grid = document.createElement('div');
  grid.className = 'grid grid-2 animate-fade-in-up stagger-3';
  grid.style.marginTop = 'var(--space-6)';

  // 1. Milestones card
  const milestonesCard = await buildMilestonesCard(profile);
  grid.appendChild(milestonesCard);

  // 2. Growth Tracker + Tip of the Day (stacked)
  const rightStack = document.createElement('div');
  rightStack.className = 'entrepreneur-stack';

  const growthCard = buildGrowthTracker(salesRecords);
  rightStack.appendChild(growthCard);

  const tipCard = buildTipOfTheDay();
  rightStack.appendChild(tipCard);

  grid.appendChild(rightStack);
  container.appendChild(grid);

  // 3. Community Rank (full width)
  const rankCard = await buildCommunityRank(profile, user);
  container.appendChild(rankCard);
}

// ── Milestones Card ────────────────────────────────────────────
async function buildMilestonesCard(profile) {
  // Fetch achieved milestones from Supabase
  let achievedKeys = new Set();
  try {
    const { data, error } = await supabase
      .from('user_milestones')
      .select('milestone_key')
      .eq('user_id', profile.id);
    if (!error && data) {
      achievedKeys = new Set(data.map(m => m.milestone_key));
    }
  } catch (e) {
    console.warn('Milestones fetch failed:', e.message);
  }

  // Auto-check milestones
  const milestonesWithStatus = MILESTONES.map(m => {
    const achieved = achievedKeys.has(m.key) || m.autoCheck(profile);
    return { ...m, achieved };
  });

  // Try to record newly auto-achieved milestones
  const newlyAchieved = milestonesWithStatus.filter(
    m => m.achieved && !achievedKeys.has(m.key)
  );
  for (const m of newlyAchieved) {
    try {
      await supabase.from('user_milestones').upsert({
        user_id: profile.id,
        milestone_key: m.key,
      }, { onConflict: 'user_id,milestone_key' });
    } catch (e) {
      // Silently skip — table might not exist yet
    }
  }

  const achievedCount = milestonesWithStatus.filter(m => m.achieved).length;
  const totalCount = milestonesWithStatus.length;
  const progressPct = Math.round((achievedCount / totalCount) * 100);

  const card = document.createElement('div');
  card.className = 'card entrepreneur-milestones-card';
  card.innerHTML = `
    <div class="card-header">
      <div>
        <div class="card-title">🏆 Business Milestones</div>
        <div class="card-subtitle">${achievedCount} of ${totalCount} achieved</div>
      </div>
      <div class="milestone-progress-ring">
        <svg viewBox="0 0 36 36" class="circular-chart">
          <path class="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
          <path class="circle" stroke-dasharray="${progressPct}, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
          <text x="18" y="20.35" class="percentage">${progressPct}%</text>
        </svg>
      </div>
    </div>
    <div class="milestones-grid">
      ${milestonesWithStatus.map(m => `
        <div class="milestone-badge ${m.achieved ? 'achieved' : 'locked'}">
          <div class="milestone-icon">${m.achieved ? m.icon : '🔒'}</div>
          <div class="milestone-info">
            <div class="milestone-title">${m.title}</div>
            <div class="milestone-desc">${m.description}</div>
          </div>
          ${m.achieved ? '<div class="milestone-check">✓</div>' : ''}
        </div>
      `).join('')}
    </div>
  `;

  return card;
}

// ── Growth Tracker ─────────────────────────────────────────────
function buildGrowthTracker(salesRecords) {
  const now = new Date();
  const day = 86400000;

  // This week's sales
  const thisWeekStart = new Date(now);
  thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay());
  thisWeekStart.setHours(0, 0, 0, 0);

  const lastWeekStart = new Date(thisWeekStart.getTime() - 7 * day);

  const thisWeekSales = salesRecords
    .filter(s => new Date(s.date) >= thisWeekStart)
    .reduce((sum, s) => sum + s.total, 0);

  const lastWeekSales = salesRecords
    .filter(s => {
      const d = new Date(s.date);
      return d >= lastWeekStart && d < thisWeekStart;
    })
    .reduce((sum, s) => sum + s.total, 0);

  const growthPct = lastWeekSales > 0
    ? ((thisWeekSales - lastWeekSales) / lastWeekSales * 100).toFixed(1)
    : thisWeekSales > 0 ? 100 : 0;

  const isUp = parseFloat(growthPct) >= 0;

  // Daily sales for sparkline (last 7 days)
  const dailyData = [];
  for (let i = 6; i >= 0; i--) {
    const dayStart = new Date(now);
    dayStart.setDate(dayStart.getDate() - i);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setHours(23, 59, 59, 999);

    const dayTotal = salesRecords
      .filter(s => {
        const d = new Date(s.date);
        return d >= dayStart && d <= dayEnd;
      })
      .reduce((sum, s) => sum + s.total, 0);
    dailyData.push(dayTotal);
  }

  const maxVal = Math.max(...dailyData, 1);
  const sparkPoints = dailyData.map((v, i) => {
    const x = (i / 6) * 140 + 5;
    const y = 35 - (v / maxVal) * 30 + 2;
    return `${x},${y}`;
  }).join(' ');

  const motivationalMsg = isUp
    ? `You're up ${Math.abs(growthPct)}% this week! Keep the momentum going 🚀`
    : parseFloat(growthPct) === 0
      ? 'Start logging sales to track your growth 📊'
      : `Down ${Math.abs(growthPct)}% this week. Check your stock levels and peak hours 💪`;

  const card = document.createElement('div');
  card.className = 'card entrepreneur-growth-card';
  card.innerHTML = `
    <div class="card-header">
      <div class="card-title">📈 Growth Tracker</div>
      <span class="growth-badge ${isUp ? 'up' : 'down'}">
        ${isUp ? '↑' : '↓'} ${Math.abs(growthPct)}%
      </span>
    </div>
    <div class="growth-body">
      <div class="growth-stats">
        <div class="growth-stat">
          <div class="growth-stat-label">This Week</div>
          <div class="growth-stat-value">${formatCurrency(thisWeekSales)}</div>
        </div>
        <div class="growth-stat">
          <div class="growth-stat-label">Last Week</div>
          <div class="growth-stat-value secondary">${formatCurrency(lastWeekSales)}</div>
        </div>
      </div>
      <div class="growth-sparkline">
        <svg viewBox="0 0 150 40" preserveAspectRatio="none">
          <defs>
            <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${isUp ? '#22c55e' : '#ef4444'}" stop-opacity="0.3"/>
              <stop offset="100%" stop-color="${isUp ? '#22c55e' : '#ef4444'}" stop-opacity="0.02"/>
            </linearGradient>
          </defs>
          <polygon points="5,37 ${sparkPoints} 145,37" fill="url(#sparkGrad)"/>
          <polyline points="${sparkPoints}" fill="none" stroke="${isUp ? '#22c55e' : '#ef4444'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="growth-message">${motivationalMsg}</div>
    </div>
  `;

  return card;
}

// ── Tip of the Day ─────────────────────────────────────────────
function buildTipOfTheDay() {
  // Use day-of-year to rotate tips
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now - start;
  const dayOfYear = Math.floor(diff / 86400000);
  const tip = BUSINESS_TIPS[dayOfYear % BUSINESS_TIPS.length];

  const card = document.createElement('div');
  card.className = 'card entrepreneur-tip-card';
  card.innerHTML = `
    <div class="tip-header">
      <span class="tip-icon">${tip.icon}</span>
      <div>
        <div class="tip-label">💡 Tip of the Day</div>
        <div class="tip-category">${tip.category}</div>
      </div>
    </div>
    <div class="tip-title">${tip.title}</div>
    <div class="tip-body">${tip.tip}</div>
  `;

  return card;
}

// ── Community Rank ─────────────────────────────────────────────
async function buildCommunityRank(profile, user) {
  let totalRetailers = 50; // default
  let rank = 10; // default

  try {
    // Count all retailers
    const { count, error: countErr } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'retailer');
    if (!countErr && count) totalRetailers = count;

    // Count retailers with higher trust score
    const { count: aboveCount, error: aboveErr } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'retailer')
      .gt('trust_score', profile.trust_score || 0);
    if (!aboveErr && aboveCount !== null) {
      rank = aboveCount + 1;
    }
  } catch (e) {
    console.warn('Community rank fetch failed:', e.message);
  }

  const percentile = totalRetailers > 0
    ? Math.max(1, Math.round((1 - (rank - 1) / totalRetailers) * 100))
    : 50;

  const trustScore = profile.trust_score || user.trustScore || 50;

  const wrapper = document.createElement('div');
  wrapper.className = 'animate-fade-in-up stagger-4';
  wrapper.style.marginTop = 'var(--space-6)';

  const card = document.createElement('div');
  card.className = 'card entrepreneur-rank-card';
  card.innerHTML = `
    <div class="rank-content">
      <div class="rank-left">
        <div class="rank-badge">
          <div class="rank-position">#${rank}</div>
          <div class="rank-of">of ${totalRetailers} retailers</div>
        </div>
      </div>
      <div class="rank-center">
        <div class="rank-title">Community Standing</div>
        <div class="rank-message">
          You're in the <strong>Top ${percentile}%</strong> of retailers in your area
        </div>
        <div class="rank-bar-container">
          <div class="rank-bar">
            <div class="rank-bar-fill" style="width: ${percentile}%"></div>
          </div>
          <div class="rank-bar-labels">
            <span>Newcomer</span>
            <span>Rising Star</span>
            <span>Top Trader</span>
          </div>
        </div>
      </div>
      <div class="rank-right">
        <div class="trust-score-display">
          <div class="trust-score-value">${trustScore}</div>
          <div class="trust-score-label">Trust Score</div>
        </div>
      </div>
    </div>
  `;

  wrapper.appendChild(card);
  return wrapper;
}
