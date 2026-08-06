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

    // Kullanıcı bilgilerini çerezden okuma ve DOM'a yansıtma
    let currentUserId = null;
    const userCookie = document.cookie.split('; ').find(row => row.startsWith('medtrack_user='));
    if (userCookie) {
        try {
            const cookieValue = userCookie.split('=')[1];
            const userData = JSON.parse(decodeURIComponent(cookieValue));
            currentUserId = userData.userId; // Cookie'de saklanan ID
            
            const nameEls = document.querySelectorAll('.user-name-display, header .flex.items-center.gap-3 .text-right p:first-child');
            const roleEls = document.querySelectorAll('.user-role-display, header .flex.items-center.gap-3 .text-right p:last-child');
            const initialsEls = document.querySelectorAll('.user-initials-display, header .flex.items-center.gap-3 .rounded-full');

            if (nameEls.length > 0) nameEls.forEach(el => el.innerText = userData.name || 'Personel');
            if (roleEls.length > 0) roleEls.forEach(el => el.innerText = userData.role || 'Kullanıcı');
            if (initialsEls.length > 0) initialsEls.forEach(el => el.innerText = userData.initials || '??');
        } catch(e) {
            console.error('Kullanıcı çerezi okunamadı:', e);
        }
    }

    // Şifre Değiştirme Modalı HTML Enjeksiyonu
    const pwdModalHtml = `
      <div id="password-change-modal" class="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center hidden">
        <div class="bg-surface-container-lowest w-full max-w-sm rounded-2xl shadow-xl overflow-hidden mx-4 fade-in">
          <div class="p-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-low">
            <h3 class="font-bold text-base text-primary flex items-center gap-2">
              <span class="material-symbols-outlined">lock_reset</span> Şifre Değiştir
            </h3>
            <button type="button" id="close-pwd-modal" class="text-on-surface-variant hover:text-error transition-colors">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>
          <form id="password-change-form" class="p-5 space-y-4">
            <div id="pwd-error-msg" class="hidden text-xs text-error bg-error-container/40 p-2 rounded"></div>
            <div id="pwd-success-msg" class="hidden text-xs text-tertiary bg-tertiary-container p-2 rounded"></div>
            <div>
              <label class="block text-xs font-bold text-on-surface-variant mb-1">Mevcut Şifre</label>
              <input type="password" id="old-password" required class="w-full bg-surface-container-low border border-outline-variant rounded-lg p-2 text-sm focus:ring-2 focus:ring-primary outline-none"/>
            </div>
            <div>
              <label class="block text-xs font-bold text-on-surface-variant mb-1">Yeni Şifre</label>
              <input type="password" id="new-password" required class="w-full bg-surface-container-low border border-outline-variant rounded-lg p-2 text-sm focus:ring-2 focus:ring-primary outline-none"/>
            </div>
            <button type="submit" class="w-full bg-primary text-white py-2.5 rounded-lg font-bold text-sm hover:opacity-90 transition-all flex items-center justify-center gap-2">
              <span class="material-symbols-outlined text-sm">save</span> Kaydet
            </button>
          </form>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', pwdModalHtml);

    const pwdModal = document.getElementById('password-change-modal');
    const pwdForm = document.getElementById('password-change-form');
    const closePwdModal = document.getElementById('close-pwd-modal');
    
    // Sağ üst ve sol alt profil alanlarına tıklanınca modalı aç
    const profileContainers = document.querySelectorAll('header .flex.items-center.gap-3.cursor-pointer, aside .flex.items-center.gap-3.cursor-pointer');
    profileContainers.forEach(container => {
        container.addEventListener('click', () => {
            if (pwdModal) pwdModal.classList.remove('hidden');
        });
    });

    if (closePwdModal) {
        closePwdModal.addEventListener('click', () => {
            pwdModal.classList.add('hidden');
            pwdForm.reset();
            document.getElementById('pwd-error-msg').classList.add('hidden');
            document.getElementById('pwd-success-msg').classList.add('hidden');
        });
    }

    if (pwdForm) {
        pwdForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const errEl = document.getElementById('pwd-error-msg');
            const sucEl = document.getElementById('pwd-success-msg');
            errEl.classList.add('hidden');
            sucEl.classList.add('hidden');

            const oldPassword = document.getElementById('old-password').value;
            const newPassword = document.getElementById('new-password').value;

            if (!currentUserId) {
                errEl.innerText = "Kullanıcı bilgisi eksik, lütfen tekrar giriş yapın.";
                errEl.classList.remove('hidden');
                return;
            }

            try {
                const res = await fetch('/api/user/password', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId: currentUserId, oldPassword, newPassword })
                });

                if (res.ok) {
                    sucEl.innerText = "Şifreniz başarıyla değiştirildi.";
                    sucEl.classList.remove('hidden');
                    pwdForm.reset();
                    setTimeout(() => {
                        pwdModal.classList.add('hidden');
                        sucEl.classList.add('hidden');
                    }, 2000);
                } else {
                    const errData = await res.json();
                    errEl.innerText = errData.error || "Şifre değiştirilemedi.";
                    errEl.classList.remove('hidden');
                }
            } catch (err) {
                errEl.innerText = "Sunucuya bağlanılamadı.";
                errEl.classList.remove('hidden');
            }
        });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHeader);
  } else {
    initHeader();
  }
})();
