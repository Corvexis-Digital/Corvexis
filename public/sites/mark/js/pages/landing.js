import { animateValue } from '../utils/helpers.js';
import { supabase } from '../utils/supabase.js';

document.addEventListener('DOMContentLoaded', () => {

  // ── Session Check: Redirect if already logged in ──────────
  const checkSession = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        // Already logged in — go to dashboard
        window.location.href = '/dashboard.html';
        return;
      }
    } catch (e) {
      console.warn('Session check failed:', e);
    }
  };
  checkSession();

  // ── Auth Modal ───────────────────────────────────────────────
  const authBackdrop = document.getElementById('auth-backdrop');
  const authModal    = document.getElementById('auth-modal');
  const authClose    = document.getElementById('auth-close');

  function openAuth(tab = 'login') {
    authBackdrop.classList.add('active');
    authModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    switchTab(tab);
    clearMessages();
  }

  function closeAuth() {
    authBackdrop.classList.remove('active');
    authModal.classList.remove('active');
    document.body.style.overflow = '';
    clearMessages();
  }

  // Nav buttons
  document.getElementById('btn-login') ?.addEventListener('click', () => openAuth('login'));
  document.getElementById('btn-signup')?.addEventListener('click', () => openAuth('register'));
  document.getElementById('hero-cta') ?.addEventListener('click', () => openAuth('register'));
  document.getElementById('cta-signup')?.addEventListener('click', () => openAuth('register'));
  // "See How It Works" now opens the register modal instead of bypassing auth
  document.getElementById('hero-demo') ?.addEventListener('click', () => openAuth('register'));

  authClose   ?.addEventListener('click', closeAuth);
  authBackdrop?.addEventListener('click', closeAuth);

  // ── Message helpers ──────────────────────────────────────────
  const authMessage = document.getElementById('auth-message');

  function showMessage(text, type = 'error') {
    if (!authMessage) return;
    authMessage.textContent = text;
    authMessage.className = `auth-message ${type}`;
    authMessage.style.display = 'block';
  }

  function clearMessages() {
    if (!authMessage) return;
    authMessage.style.display = 'none';
    authMessage.textContent = '';
    authMessage.className = 'auth-message';
  }

  // ── Tab switching ────────────────────────────────────────────
  const loginTabs    = document.querySelectorAll('.login-tab');
  const loginForm    = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');

  function switchTab(tab) {
    loginTabs.forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
    if (loginForm)    loginForm.style.display    = tab === 'login'    ? 'flex' : 'none';
    if (registerForm) registerForm.style.display = tab === 'register' ? 'flex' : 'none';
  }

  loginTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      switchTab(tab.dataset.tab);
      clearMessages();
    });
  });

  // ── Role selector ────────────────────────────────────────────
  document.querySelectorAll('.role-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.role-option').forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
    });
  });

  // ── Login Form ───────────────────────────────────────────────
  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearMessages();

    const identifier = document.getElementById('login-identifier').value.trim();
    const password   = document.getElementById('login-pin').value;
    const submitBtn  = loginForm.querySelector('button[type="submit"]');
    const origText   = submitBtn.textContent;

    if (!identifier || !password) {
      showMessage('Please enter your email and password.');
      return;
    }

    submitBtn.textContent = 'Logging in…';
    submitBtn.disabled = true;

    try {
      const { error } = await supabase.auth.signInWithPassword({ email: identifier, password });
      if (error) throw error;
      // Success — redirect to dashboard
      window.location.href = '/dashboard.html';
    } catch (err) {
      console.warn('Login failed:', err.message);
      // Show error message — NO demo mode fallback
      if (err.message.includes('Invalid login')) {
        showMessage('Invalid email or password. Please try again.');
      } else if (err.message.includes('Email not confirmed')) {
        showMessage('Please check your email and confirm your account before logging in.', 'warning');
      } else {
        showMessage(err.message || 'Login failed. Please check your credentials.');
      }
    } finally {
      submitBtn.textContent = origText;
      submitBtn.disabled = false;
    }
  });

  // ── Register Form ────────────────────────────────────────────
  registerForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearMessages();

    const role     = document.querySelector('.role-option.active')?.dataset.role ?? 'retailer';
    const name     = document.getElementById('reg-name').value.trim();
    const business = document.getElementById('reg-business').value.trim();
    const phone    = document.getElementById('reg-phone').value.trim();
    const email    = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const address  = document.getElementById('reg-address').value.trim();
    const cipc     = document.getElementById('reg-cipc').checked;

    // Validation
    if (!name || !business || !email || !password) {
      showMessage('Please fill in all required fields.');
      return;
    }
    if (password.length < 6) {
      showMessage('Password must be at least 6 characters.');
      return;
    }

    const submitBtn = registerForm.querySelector('button[type="submit"]');
    const origText  = submitBtn.textContent;

    submitBtn.textContent = 'Creating Account…';
    submitBtn.disabled = true;

    try {
      // 1. Supabase Auth signup with metadata
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            owner_name: name,
            business_name: business,
            phone: phone,
            role: role,
            address: address,
          }
        }
      });
      if (authError) throw authError;

      // 2. Check if email confirmation is required
      if (authData?.user && !authData.session) {
        // Email confirmation is enabled — user needs to verify email
        showMessage(
          'Account created! Please check your email to confirm your account before logging in.',
          'success'
        );
        // Reset form
        registerForm.reset();
        document.querySelectorAll('.role-option').forEach(o => o.classList.remove('active'));
        document.querySelector('.role-option[data-role="retailer"]')?.classList.add('active');
        return;
      }

      // 3. Session available — email confirmation disabled or auto-confirmed
      if (authData?.user && authData.session) {
        try {
          // Write profile to public.users
          const { error: dbError } = await supabase.from('users').insert([{
            id: authData.user.id,
            role,
            business_name: business,
            owner_name: name,
            phone,
            email,
            address,
            cipc_registered: cipc,
            trust_score: 50,
            is_verified: false,
          }]);
          if (dbError) {
            console.warn('Profile insert note:', dbError.message);
          }
        } catch (dbErr) {
          console.warn('Database write note:', dbErr.message);
        }

        // Redirect to dashboard with real session
        window.location.href = '/dashboard.html';
        return;
      }

      // Fallback: something unexpected
      showMessage('Account created. Please try logging in.', 'success');

    } catch (err) {
      console.warn('Registration failed:', err.message);
      // Show error — NO demo mode fallback
      if (err.message.includes('already registered')) {
        showMessage('This email is already registered. Try logging in instead.');
      } else {
        showMessage(err.message || 'Registration failed. Please try again.');
      }
    } finally {
      submitBtn.textContent = origText;
      submitBtn.disabled = false;
    }
  });

  // ── Stats counter animation ──────────────────────────────────
  const statsBar = document.getElementById('stats-bar');
  if (statsBar) {
    let statsAnimated = false;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !statsAnimated) {
          statsAnimated = true;
          document.querySelectorAll('.stat-number[data-target]').forEach(el => {
            animateValue(el, 0, parseInt(el.dataset.target), 2000);
          });
        }
      });
    }, { threshold: 0.5 });
    observer.observe(statsBar);
  }

}); // end DOMContentLoaded
