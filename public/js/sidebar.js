/**
 * MedTrack OHS - Unified Navigation Sidebar Component & Mobile Hamburger Menu
 */

(function () {
  const MENU_ITEMS = [
    { path: '/dashboard', label: 'Anasayfa', icon: 'dashboard', iconClass: 'text-purple-600' },
    { path: '/patients', label: 'Hastalar', icon: 'group', iconClass: 'text-purple-600' },
    { path: '/examinations', label: 'Muayene Planlama', icon: 'calendar_month', altPaths: ['/new-examination'], iconClass: 'text-purple-600' },
    { path: '/occupational-diseases', label: 'Meslek Hastalıkları', icon: 'coronavirus', iconClass: 'text-purple-600' },
    { path: '/vaccinations', label: 'Aşı Takibi', icon: 'vaccines', iconClass: 'text-purple-600' },
    { path: '/referrals', label: 'Sevk İşlemleri', icon: 'local_hospital', iconClass: 'text-purple-600' },
    { path: '/lab-results', label: 'Tetkikler', icon: 'biotech', iconClass: 'text-purple-600' },
    { path: '/medicines', label: 'İlaç Listesi', icon: 'pill', iconClass: 'text-purple-600' },
    { path: '/medical-supplies', label: 'Tıbbi Malzeme Takibi', icon: 'inventory_2', altPaths: ['/supplies'], iconClass: 'text-purple-600' },
    { path: '/infirmary-visits', label: 'Revir Ziyaretleri', icon: 'local_hospital', altPaths: ['/revir', '/clinic-visits'], iconClass: 'text-purple-600' },
    { path: '/work-accidents', label: 'İş Kazaları Takibi', icon: 'warning', altPaths: ['/accidents', '/kaza'], iconClass: 'text-purple-600' },
    { path: '/notifications', label: 'Bildirimler', icon: 'notifications', iconClass: 'text-purple-600' },
    { path: '/register', label: 'Kullanıcı Ekle', icon: 'person_add', iconClass: 'text-blue-600' },
    { path: '/admin', label: 'Sistem Yönetimi', icon: 'admin_panel_settings', iconClass: 'text-red-600', altPaths: ['/admin.html'] }
  ];

  function initSidebar() {
    // Get user info from cookie to determine what to show
    let userName = "Personel";
    let userRole = "Kullanıcı"; // Default display role
    let userSystemRole = "HEALTH_STAFF"; // System Role for logic
    let userInitials = "??";
    
    function getCookie(name) {
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
      return null;
    }

    try {
      const cookieVal = getCookie('medtrack_user');
      if (cookieVal) {
        const userData = JSON.parse(cookieVal);
        if (userData.name) userName = userData.name;
        if (userData.role) userRole = userData.role;
        // Check if there's a system role, otherwise fallback
        userSystemRole = userData.role || 'HEALTH_STAFF'; 
        if (userData.initials) userInitials = userData.initials;
      }
    } catch(e) {}

    const filteredItems = MENU_ITEMS.filter(item => {
      if (item.path === '/admin' || item.path === '/register') {
        return userSystemRole === 'SYSTEM_ADMIN' || userSystemRole === 'DOCTOR_ADMIN' || userRole === 'SYSTEM_ADMIN' || userRole === 'DOCTOR_ADMIN' || userRole === 'Doktor';
      }
      return true;
    });

    const sidebar = document.getElementById('main-sidebar') || document.querySelector('aside');
    if (!sidebar) return;

    sidebar.id = 'main-sidebar';
    sidebar.className = "h-screen w-64 fixed left-0 top-0 bg-surface-container-lowest border-r border-outline-variant flex flex-col py-6 z-50 transition-transform duration-300 -translate-x-full lg:translate-x-0";

    const currentPath = window.location.pathname.toLowerCase().replace(/\/$/, '') || '/dashboard';

    const navHTML = filteredItems.map(item => {
      const isPathMatch = currentPath === item.path.toLowerCase() || 
                          (item.altPaths && item.altPaths.some(ap => currentPath.startsWith(ap.toLowerCase())));
      const isActive = isPathMatch;

      const activeClass = "flex items-center gap-3 px-4 py-3 text-primary font-bold border-l-4 border-primary bg-secondary-container rounded-r-lg transition-transform active:scale-[0.99]";
      const inactiveClass = "flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-container-high transition-colors duration-200";

      const iconClass = item.iconClass || '';

      return `
        <a href="${item.path}" class="${isActive ? activeClass : inactiveClass}">
          <span class="material-symbols-outlined ${iconClass}">${item.icon}</span>
          <span class="text-sm font-medium">${item.label}</span>
        </a>
      `;
    }).join('');

    sidebar.innerHTML = `
      <div class="px-6 mb-8 flex items-center gap-3">
        <div class="w-10 h-10 bg-[#005eb8] rounded-lg flex items-center justify-center text-white font-bold">
          <span class="material-symbols-outlined">medical_services</span>
        </div>
        <div>
          <h1 class="text-2xl font-bold text-primary tracking-tight">MedTrack</h1>
        </div>
      </div>
      <nav class="flex-1 px-4 space-y-1 overflow-y-auto">
        ${navHTML}
      </nav>
      <div class="px-4 mt-auto pt-4 border-t border-outline-variant space-y-1">
        <a class="flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-container-high transition-colors duration-200" href="/examinations">
          <span class="material-symbols-outlined text-primary">add_circle</span>
          <span class="font-bold text-primary text-sm">Muayene Planla</span>
        </a>
        <div class="mt-2 p-3 bg-surface-container-low rounded-xl flex items-center gap-3 cursor-pointer user-profile-sidebar" onclick="if(document.getElementById('password-change-modal')) document.getElementById('password-change-modal').classList.remove('hidden')">
          <div class="w-9 h-9 rounded-full bg-[#005eb8] text-white flex items-center justify-center font-bold text-xs shrink-0 user-initials-display">
            ${userInitials}
          </div>
          <div class="overflow-hidden">
            <p class="text-sm font-bold truncate text-on-surface user-name-display">${userName}</p>
            <p class="text-[10px] text-secondary truncate user-role-display">${userRole}</p>
          </div>
        </div>
      </div>
    `;

    // Ensure mobile overlay exists
    let overlay = document.getElementById('sidebar-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'sidebar-overlay';
      overlay.className = "fixed inset-0 bg-black/40 z-40 hidden lg:hidden transition-opacity";
      overlay.onclick = window.toggleSidebar;
      document.body.appendChild(overlay);
    }
  }

  window.toggleSidebar = function () {
    const sb = document.getElementById('main-sidebar') || document.querySelector('aside');
    const ov = document.getElementById('sidebar-overlay');
    if (!sb) return;
    const isClosed = sb.classList.contains('-translate-x-full');
    if (isClosed) {
      sb.classList.remove('-translate-x-full');
      ov?.classList.remove('hidden');
    } else {
      sb.classList.add('-translate-x-full');
      ov?.classList.add('hidden');
    }
  };

  // Execute immediately since script is placed directly after <aside>
  initSidebar();
})();
