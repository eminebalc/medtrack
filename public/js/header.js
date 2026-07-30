(function() {
  function initHeader() {
    const notifBtn = document.getElementById('btn-notification-toggle');
    const notifDropdown = document.getElementById('notification-dropdown');
    const notifBadge = document.getElementById('notification-badge');
    const notifCountBadge = document.getElementById('notif-count-badge');
    const markAllReadBtn = document.getElementById('btn-mark-all-read');

    const helpBtn = document.getElementById('btn-help-toggle');
    const helpModal = document.getElementById('help-modal');

    const settingsBtn = document.getElementById('btn-settings-toggle');
    const settingsModal = document.getElementById('settings-modal');

    if(notifBtn) {
        notifBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if(notifDropdown) notifDropdown.classList.toggle('hidden');
        });
    }

    if(markAllReadBtn) {
        markAllReadBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (notifBadge) notifBadge.style.display = 'none';
            if (notifCountBadge) {
                notifCountBadge.innerText = '0 Yeni';
                notifCountBadge.className = 'px-2 py-0.5 text-[10px] font-bold rounded-full bg-surface-container-high text-on-surface-variant';
            }
        });
    }

    if(helpBtn) {
        helpBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if(helpModal) {
                helpModal.classList.remove('hidden');
                helpModal.style.display = 'flex';
            }
        });
    }

    if(settingsBtn) {
        settingsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if(settingsModal) {
                settingsModal.classList.remove('hidden');
                settingsModal.style.display = 'flex';
            }
        });
    }

    document.addEventListener('click', (e) => {
      if (notifDropdown && notifBtn) {
          if (!notifDropdown.contains(e.target) && !notifBtn.contains(e.target)) {
              notifDropdown.classList.add('hidden');
          }
      }
    });
    
    [helpModal, settingsModal].forEach(modal => {
        if(modal) {
            const closeBtns = modal.querySelectorAll('button.close-modal-btn');
            closeBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    modal.classList.add('hidden');
                    modal.style.display = '';
                });
            });
        }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHeader);
  } else {
    initHeader();
  }
})();
