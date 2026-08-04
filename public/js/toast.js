/**
 * MedTrack OHS - Global Toast Notification System
 */

(function () {
  // Toast container'ı oluştur
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.className = 'fixed bottom-4 right-4 z-[9999] flex flex-col gap-3 pointer-events-none';
    document.body.appendChild(toastContainer);
  }

  const icons = {
    success: 'check_circle',
    error: 'error',
    warning: 'warning',
    info: 'info'
  };

  const colors = {
    success: 'bg-tertiary-fixed text-tertiary border-tertiary/20 shadow-[0_4px_12px_rgba(0,84,18,0.15)]',
    error: 'bg-error-container text-error border-error/20 shadow-[0_4px_12px_rgba(186,26,26,0.15)]',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-200 shadow-[0_4px_12px_rgba(202,138,4,0.15)]',
    info: 'bg-primary-container text-on-primary border-primary/20 shadow-[0_4px_12px_rgba(0,94,184,0.15)]'
  };

  /**
   * Bildirim (Toast) gösterir.
   * @param {string} message - Gösterilecek mesaj.
   * @param {string} type - Bildirim tipi ('success', 'error', 'warning', 'info').
   * @param {number} duration - Ekranda kalma süresi (ms). Varsayılan 4000.
   */
  window.showToast = function (message, type = 'info', duration = 4000) {
    if (!colors[type]) type = 'info';

    const toast = document.createElement('div');
    toast.className = `flex items-center gap-3 px-4 py-3 rounded-lg border backdrop-blur-md font-semibold text-sm transform transition-all duration-300 translate-y-8 opacity-0 pointer-events-auto ${colors[type]}`;
    
    toast.innerHTML = `
      <span class="material-symbols-outlined text-[22px]">${icons[type]}</span>
      <p class="flex-1 m-0">${message}</p>
      <button onclick="this.parentElement.remove()" class="text-current opacity-70 hover:opacity-100 p-1 ml-2 transition-opacity outline-none">
        <span class="material-symbols-outlined text-[18px]">close</span>
      </button>
    `;

    toastContainer.appendChild(toast);

    // Animasyon (Görünür yap)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        toast.classList.remove('translate-y-8', 'opacity-0');
        toast.classList.add('translate-y-0', 'opacity-100');
      });
    });

    // Otomatik kapanma
    setTimeout(() => {
      if (toast.parentElement) {
        toast.classList.remove('translate-y-0', 'opacity-100');
        toast.classList.add('translate-y-4', 'opacity-0');
        setTimeout(() => toast.remove(), 300); // animasyon bitişi sonrası DOM'dan sil
      }
    }, duration);
  };
})();
