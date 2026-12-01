// ============================================
// mARK Modal System
// ============================================

let activeModal = null;
let activeBackdrop = null;

/**
 * Open a modal dialog
 * @param {object} options - { title, content (HTML string), footer (HTML string), width, onClose }
 */
export function openModal({ title, content, footer = '', width = '540px', onClose = null }) {
  closeModal(); // Close any existing modal

  // Create backdrop
  activeBackdrop = document.createElement('div');
  activeBackdrop.className = 'modal-backdrop';
  activeBackdrop.id = 'modal-backdrop';

  // Create modal
  activeModal = document.createElement('div');
  activeModal.className = 'modal';
  activeModal.style.maxWidth = width;

  activeModal.innerHTML = `
    <div class="modal-header">
      <h3 class="modal-title">${title}</h3>
      <button class="modal-close" id="modal-close" aria-label="Close modal">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/>
        </svg>
      </button>
    </div>
    <div class="modal-body">
      ${content}
    </div>
    ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
  `;

  document.body.appendChild(activeBackdrop);
  document.body.appendChild(activeModal);

  // Animate in
  requestAnimationFrame(() => {
    activeBackdrop.classList.add('active');
    activeModal.classList.add('active');
  });

  // Close events
  activeModal.querySelector('#modal-close').addEventListener('click', () => {
    closeModal();
    if (onClose) onClose();
  });

  activeBackdrop.addEventListener('click', () => {
    closeModal();
    if (onClose) onClose();
  });

  // ESC key close
  const escHandler = (e) => {
    if (e.key === 'Escape') {
      closeModal();
      if (onClose) onClose();
      document.removeEventListener('keydown', escHandler);
    }
  };
  document.addEventListener('keydown', escHandler);

  // Prevent body scroll
  document.body.style.overflow = 'hidden';

  return activeModal;
}

/**
 * Close the active modal
 */
export function closeModal() {
  if (activeModal) {
    activeModal.classList.remove('active');
    activeBackdrop.classList.remove('active');
    setTimeout(() => {
      activeModal?.remove();
      activeBackdrop?.remove();
      activeModal = null;
      activeBackdrop = null;
      document.body.style.overflow = '';
    }, 250);
  }
}

/**
 * Create a confirmation dialog
 */
export function confirmDialog({ title, message, confirmText = 'Confirm', cancelText = 'Cancel', type = 'danger' }) {
  return new Promise((resolve) => {
    const content = `<p style="color: var(--text-secondary); line-height: 1.6;">${message}</p>`;
    const footer = `
      <button class="btn btn-secondary" id="modal-cancel">${cancelText}</button>
      <button class="btn btn-${type}" id="modal-confirm">${confirmText}</button>
    `;

    const modal = openModal({ title, content, footer, width: '440px' });

    modal.querySelector('#modal-cancel').addEventListener('click', () => {
      closeModal();
      resolve(false);
    });

    modal.querySelector('#modal-confirm').addEventListener('click', () => {
      closeModal();
      resolve(true);
    });
  });
}
