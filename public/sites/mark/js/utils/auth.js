// ============================================
// mARK Auth Module — Supabase Session & Profile
// ============================================

import { supabase } from './supabase.js';

/** Cached user profile (populated after first fetch) */
let _cachedProfile = null;

/**
 * Get the currently authenticated Supabase user + their public.users profile.
 * Returns { session, user, profile } or { session: null, user: null, profile: null }.
 */
export async function getCurrentUser() {
  try {
    const { data: { session }, error: sessionErr } = await supabase.auth.getSession();
    if (sessionErr || !session) {
      _cachedProfile = null;
      return { session: null, user: null, profile: null };
    }

    const user = session.user;

    // Return cached profile if we already have it for this user
    if (_cachedProfile && _cachedProfile.id === user.id) {
      return { session, user, profile: _cachedProfile };
    }

    // Fetch profile from public.users
    const { data: profile, error: profileErr } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileErr || !profile) {
      // User is authenticated but has no profile row yet
      // This can happen if email confirmation just completed
      // or if the profile insert failed during registration.
      // Build a minimal profile from auth metadata.
      const meta = user.user_metadata || {};
      _cachedProfile = {
        id: user.id,
        role: meta.role || 'retailer',
        business_name: meta.business_name || 'My Business',
        owner_name: meta.owner_name || user.email?.split('@')[0] || 'User',
        phone: meta.phone || '',
        email: user.email || '',
        address: meta.address || '',
        trust_score: 50,
        is_verified: false,
        cipc_registered: false,
        created_at: user.created_at,
      };
    } else {
      _cachedProfile = profile;
    }

    return { session, user, profile: _cachedProfile };
  } catch (err) {
    console.error('Auth check failed:', err);
    _cachedProfile = null;
    return { session: null, user: null, profile: null };
  }
}

/**
 * Require authentication — call at the top of every protected page.
 * If no valid session, redirects to the landing page.
 * Returns the profile if authenticated.
 */
export async function requireAuth() {
  const { session, profile } = await getCurrentUser();

  if (!session) {
    // Not logged in — send to landing
    window.location.href = '/';
    // Throw to stop further page initialization
    throw new Error('AUTH_REDIRECT');
  }

  return profile;
}

/**
 * Sign out the current user and redirect to landing page.
 */
export async function logout() {
  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.warn('Logout error:', err);
  }
  _cachedProfile = null;
  window.location.href = '/';
}

/**
 * Clear the cached profile (useful after profile updates).
 */
export function clearProfileCache() {
  _cachedProfile = null;
}

/**
 * Listen for auth state changes (login/logout from other tabs, token refresh).
 */
export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') {
      _cachedProfile = null;
    }
    callback(event, session);
  });
}
