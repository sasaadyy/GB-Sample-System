function renderSystemSidebar(sidebarEl, user, activeKey, onLogoutFn) {
  if (!sidebarEl) return;
  const sysCfg = getActiveSystemConfig();
  const menus = getSidebarMenusForUser(user, sysCfg.key);

  const headerEl = document.createElement('div');
  headerEl.className = 'sidebar-header';
  headerEl.style.display = 'flex';
  headerEl.style.alignItems = 'center';
  headerEl.style.justifyContent = 'space-between';
  headerEl.style.gap = '10px';
  headerEl.style.marginBottom = '18px';

  const titleEl = document.createElement('h2');
  titleEl.id = 'sidebarFactoryTitle';
  titleEl.style.margin = '0';
  titleEl.style.paddingRight = '0';
  titleEl.style.lineHeight = '1.3';
  titleEl.textContent = `${sysCfg.name} (${sysCfg.picDept})`;

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'burger-btn-sidebar';
  closeBtn.title = 'Tutup Sidebar';
  closeBtn.textContent = '✕';
  closeBtn.style.position = 'static';
  closeBtn.style.flexShrink = '0';
  closeBtn.onclick = () => {
    if (typeof toggleSidebar === 'function') toggleSidebar();
  };

  headerEl.appendChild(titleEl);
  headerEl.appendChild(closeBtn);

  sidebarEl.innerHTML = '';
  sidebarEl.appendChild(headerEl);

  menus.forEach(m => {
    const a = document.createElement('a');
    a.href = m.href;
    a.textContent = m.label;
    if (m.key === activeKey) a.classList.add('active');
    sidebarEl.appendChild(a);
  });

  const logoutA = document.createElement('a');
  logoutA.href = '/index.html';
  logoutA.style.marginTop = 'auto';
  logoutA.textContent = '🚪 Logout';
  logoutA.onclick = (e) => {
    if (typeof onLogoutFn === 'function') onLogoutFn(e);
  };
  sidebarEl.appendChild(logoutA);
}
