const SYSTEM_CONFIGS = {
  FINISHED_GOODS: {
    key: 'FINISHED_GOODS',
    name: 'Finished Goods (Golf Ball Sample)',
    shortName: 'finished goods',
    picDept: 'WTGB Dept.',
    landingPage: '/dashboard.html',
    factoryCodes: { GB1: 'GB1', GB2: 'GB2' },
    defaultSupplier: { GB1: 'Customer / Sample GB1', GB2: 'Customer / Sample GB2' },
    staffName: { GB1: 'Staff WTGB GB1', GB2: 'Staff WTGB GB2' },
    defaultApprover: 'Asst. Manager WTGB'
  },
  SPARE_PART_MOLD: {
    key: 'SPARE_PART_MOLD',
    name: 'Spare Part & Mold',
    shortName: 'spare part & mold',
    picDept: 'PPC Dept.',
    landingPage: '/input-in-sparepart-mold.html',
    factoryCodes: { GB1: 'J31EQ', GB2: 'J32EQ' },
    defaultSupplier: { GB1: 'HIG Supplier GB1', GB2: 'HIG Supplier GB2' },
    staffName: { GB1: 'Linda Apriyani', GB2: 'Bella Sri Wahyuni' },
    defaultApprover: 'Budi Hartoko'
  },
  RAW_MATERIAL: {
    key: 'RAW_MATERIAL',
    name: 'Raw Material Sample',
    shortName: 'raw material sample',
    picDept: 'WTGB Dept.',
    landingPage: '/raw-material-sample.html',
    factoryCodes: { GB1: 'WTGB1', GB2: 'WTGB2' },
    defaultSupplier: { GB1: 'Raw Material Supplier GB1', GB2: 'Raw Material Supplier GB2' },
    staffName: { GB1: 'Ira Sugiawati', GB2: 'Ira Sugiawati' },
    defaultApprover: 'Dinar Panji'
  }
};

function getActiveSystemKey() {
  try {
    const u = JSON.parse(localStorage.getItem('current_user') || 'null');
    return u?.system_key || localStorage.getItem('active_system') || 'FINISHED_GOODS';
  } catch (_) {
    return 'FINISHED_GOODS';
  }
}

function getActiveSystemConfig() {
  return SYSTEM_CONFIGS[getActiveSystemKey()] || SYSTEM_CONFIGS.FINISHED_GOODS;
}

function getSidebarMenusForUser(user, systemKey) {
  const role = user?.role || 'staff';

  if (role === 'atasan' || role === 'admin') {
    return [
      { href: '/dashboard.html', label: '📊 Dashboard', key: 'dashboard' },
      { href: '/report.html', label: '📑 Report', key: 'report' },
      { href: '/data-movement.html', label: '🔄 Data Movement', key: 'movement' },
      { href: '/stock-opname.html', label: '📋 Stock Opname', key: 'stock-opname' },
      { href: '/master-data.html', label: '🗄️ Master Data', key: 'master-data' }
    ];
  }

  if (systemKey === 'RAW_MATERIAL') {
    return [
      { href: '/dashboard.html', label: '📊 Dashboard', key: 'dashboard' },
      { href: '/raw-material-sample.html?mode=IN', label: '📥 Raw Material IN', key: 'rm-in' },
      { href: '/raw-material-sample.html?mode=OUT', label: '📤 Raw Material OUT', key: 'rm-out' },
      { href: '/report.html', label: '📑 Report', key: 'report' },
      { href: '/data-movement.html', label: '🔄 Data Movement', key: 'movement' },
      { href: '/stock-opname.html', label: '📋 Stock Opname', key: 'stock-opname' }
    ];
  }

  if (systemKey === 'SPARE_PART_MOLD') {
    return [
      { href: '/dashboard.html', label: '📊 Dashboard', key: 'dashboard' },
      { href: '/input-in-sparepart-mold.html', label: '📥 Input IN', key: 'spm-in' },
      { href: '/input-out-sparepart-mold.html', label: '📤 Input OUT', key: 'spm-out' },
      { href: '/report.html', label: '📑 Report', key: 'report' },
      { href: '/data-movement.html', label: '🔄 Data Movement', key: 'movement' },
      { href: '/stock-opname.html', label: '📋 Stock Opname', key: 'stock-opname' }
    ];
  }

  return [
    { href: '/dashboard.html', label: '📊 Dashboard', key: 'dashboard' },
    { href: '/input-in.html', label: '📥 Input IN', key: 'input-in' },
    { href: '/input-out.html', label: '📤 Input OUT', key: 'input-out' },
    { href: '/report.html', label: '📑 Report', key: 'report' },
    { href: '/data-movement.html', label: '🔄 Data Movement', key: 'movement' },
    { href: '/stock-opname.html', label: '📋 Stock Opname', key: 'stock-opname' },
    { href: '/master-data.html', label: '🗄️ Master Data', key: 'master-data' }
  ];
}

function formatSidebarPortalFactoryTitle(user, sysCfg) {
  const portalLabel = String(sysCfg?.shortName || sysCfg?.name || 'finished goods').toLowerCase();
  const role = String(user?.role || 'staff').toLowerCase();

  if (role === 'admin' || role === 'atasan') {
    return `${portalLabel} | Factory 1 & 2`;
  }

  const subRole = String(user?.sub_role || '').trim().toLowerCase();
  const factoryCode = String(user?.factory_code || '').trim().toUpperCase();
  const username = String(user?.username || '').trim().toLowerCase();
  const isGB2 = subRole === 'gb2' || factoryCode === 'II' || factoryCode === 'GB2' || username === 'staff_gb2';

  return `${portalLabel} | ${isGB2 ? 'Factory 2' : 'Factory 1'}`;
}

function renderSystemSidebar(sidebarEl, user, activeKey, onLogoutFn) {
  if (!sidebarEl) return;
  const sysCfg = getActiveSystemConfig();
  const menus = getSidebarMenusForUser(user, sysCfg.key);

  const headerEl = document.createElement('div');
  headerEl.className = 'sidebar-header';
  headerEl.style.display = 'flex';
  headerEl.style.alignItems = 'flex-start';
  headerEl.style.justifyContent = 'space-between';
  headerEl.style.gap = '10px';
  headerEl.style.marginBottom = '18px';

  const titleEl = document.createElement('h2');
  titleEl.id = 'sidebarFactoryTitle';
  titleEl.style.margin = '0';
  titleEl.style.paddingRight = '0';
  titleEl.style.lineHeight = '1.3';
  titleEl.style.flex = '1';
  titleEl.textContent = formatSidebarPortalFactoryTitle(user, sysCfg);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'burger-btn-sidebar';
  closeBtn.title = 'Tutup Sidebar';
  closeBtn.textContent = '✕';
  closeBtn.style.position = 'static';
  closeBtn.style.top = 'auto';
  closeBtn.style.right = 'auto';
  closeBtn.style.flexShrink = '0';
  closeBtn.style.marginTop = '2px';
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

function getSparePartMoldCatalog(factoryKey, category) {
  const isGB2 = String(factoryKey || '').toUpperCase() === 'GB2';
  const isMold = String(category || '').toLowerCase() === 'mold';

  let list = [];
  if (isMold) {
    list = isGB2
      ? (typeof MOLD2 !== 'undefined' ? MOLD2 : (window.MOLD2 || []))
      : (typeof MOLD1 !== 'undefined' ? MOLD1 : (window.MOLD1 || []));
  } else {
    list = isGB2
      ? (typeof SPARE_PART2 !== 'undefined' ? SPARE_PART2 : (window.SPARE_PART2 || []))
      : (typeof SPARE_PART1 !== 'undefined' ? SPARE_PART1 : (window.SPARE_PART1 || []));
  }

  return Array.isArray(list) ? list : [];
}

function formatYYMM(dateStr) {
  const d = dateStr ? new Date(dateStr + 'T00:00:00') : new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${yy}${mm}`;
}

function formatYYMMDD(dateStr) {
  const d = dateStr ? new Date(dateStr + 'T00:00:00') : new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yy}${mm}${dd}`;
}

function getNextSyncedSequence(systemKey, factoryKey, existingDocs = []) {
  let maxSeq = 0;
  (existingDocs || []).forEach((doc) => {
    if ((doc.system_key || 'FINISHED_GOODS') !== systemKey) return;
    if ((doc.factory_key || 'GB1') !== factoryKey) return;
    const seq = Number(doc.seq_number || 0);
    if (!Number.isNaN(seq) && seq > maxSeq) maxSeq = seq;
  });
  return String(maxSeq + 1).padStart(3, '0');
}

function buildSparePartDocNumber({ factoryKey, dateStr, seqStr, invoiceNo, direction }) {
  const cfg = SYSTEM_CONFIGS.SPARE_PART_MOLD;
  const facCode = cfg.factoryCodes[factoryKey] || 'J31EQ';
  const yymm = formatYYMM(dateStr);
  const cleanInv = String(invoiceNo || 'HIG1201').trim().toUpperCase().replace(/\s+/g, '');
  const dirTag = direction === 'OUT' ? '-OUT' : '-IN';
  return `${facCode}${yymm}-${seqStr}-${cleanInv}${dirTag}`;
}

function buildRawMaterialDocNumber({ factoryKey, dateStr, seqStr, invoiceNo, direction }) {
  const cfg = SYSTEM_CONFIGS.RAW_MATERIAL;
  const facCode = cfg.factoryCodes[factoryKey] || 'WTGB1';
  const yymmdd = formatYYMMDD(dateStr);
  const cleanInv = String(invoiceNo || 'TEST-01').trim().toUpperCase().replace(/\s+/g, '');
  const dirTag = direction === 'OUT' ? 'OUT' : 'IN';
  return `${facCode}${yymmdd}-${seqStr}-${cleanInv}-${dirTag}`;
}

function openFlexibleReportModal({
  title,
  docNo,
  factoryLabel,
  tanggal,
  supplierOrPic,
  receivedBy,
  approverName,
  status,
  items
}) {
  const rowsHtml = (items || []).map((it, idx) => `
    <tr>
      <td style="border:1px solid #334155;padding:6px;text-align:center;">${idx + 1}</td>
      <td style="border:1px solid #334155;padding:6px;">${it.item_type || it.item || '-'}</td>
      <td style="border:1px solid #334155;padding:6px;">${it.part_no || '-'}</td>
      <td style="border:1px solid #334155;padding:6px;">${it.part_name || '-'}</td>
      <td style="border:1px solid #334155;padding:6px;text-align:center;">${it.unit || '-'}</td>
      <td style="border:1px solid #334155;padding:6px;text-align:right;">${Number(it.qty || 0).toLocaleString('id-ID')}</td>
      <td style="border:1px solid #334155;padding:6px;">${it.remarks || '-'}</td>
    </tr>
  `).join('');

  const totalQty = (items || []).reduce((acc, it) => acc + Number(it.qty || 0), 0);

  const win = window.open('', '_blank', 'width=860,height=650');
  win.document.write(`
    <html>
    <head>
      <title>${title} — ${docNo}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 24px; color: #0f172a; }
        h2 { margin: 0 0 4px; color: #1e3a8a; }
        .meta { margin: 14px 0; font-size: 13px; line-height: 1.6; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 12.5px; }
        th { background: #1e3a8a; color: #fff; border: 1px solid #334155; padding: 7px; }
        .sign-grid { display: flex; justify-content: space-between; margin-top: 40px; text-align: center; font-size: 13px; }
        .sign-box { width: 42%; }
        .sign-space { height: 60px; }
        @media print { .no-print { display: none; } }
      </style>
    </head>
    <body>
      <div class="no-print" style="margin-bottom:14px;">
        <button onclick="window.print()" style="padding:8px 14px;background:#1e3a8a;color:#fff;border:none;border-radius:6px;cursor:pointer;">Cetak / Simpan PDF</button>
      </div>
      <h2>${title}</h2>
      <div>No. Dokumen: <strong>${docNo}</strong> | Status Approval: <strong>${String(status || 'pending').toUpperCase()}</strong></div>
      <div class="meta">
        <strong>Factory:</strong> ${factoryLabel} &nbsp;|&nbsp;
        <strong>Tanggal:</strong> ${tanggal} &nbsp;|&nbsp;
        <strong>Supplier / Ref:</strong> ${supplierOrPic || '-'}
      </div>
      <table>
        <thead>
          <tr>
            <th>No</th><th>Kategori</th><th>Part Number</th><th>Part Name</th>
            <th>Unit</th><th>Qty</th><th>Remarks</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
          <tr>
            <td colspan="5" style="border:1px solid #334155;padding:7px;text-align:right;font-weight:bold;">TOTAL QTY</td>
            <td style="border:1px solid #334155;padding:7px;text-align:right;font-weight:bold;">${totalQty.toLocaleString('id-ID')}</td>
            <td style="border:1px solid #334155;padding:7px;"></td>
          </tr>
        </tbody>
      </table>
      <div class="sign-grid">
        <div class="sign-box">
          <div>Received By (Staff)</div>
          <div class="sign-space"></div>
          <div><strong>${receivedBy}</strong></div>
        </div>
        <div class="sign-box">
          <div>Approved By (Asst. Manager)</div>
          <div class="sign-space"></div>
          <div><strong>${approverName}</strong></div>
        </div>
      </div>
    </body>
    </html>
  `);
  win.document.close();
}
