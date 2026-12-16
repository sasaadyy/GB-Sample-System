const SYSTEM_CONFIGS = {
  FINISHED_GOODS: {
    key: 'FINISHED_GOODS',
    name: 'Finished Goods (Golf Ball Sample)',
    shortName: 'Export Sample',
    picDept: 'WT Dept.',
    landingPage: '/dashboard.html',
    factoryNames: { GB1: 'Factory 1', GB2: 'Factory 2' },
    defaultSupplier: { GB1: 'Customer / Sample Factory 1', GB2: 'Customer / Sample Factory 2' },
    staffName: { GB1: 'Staff WT Factory 1', GB2: 'Staff WT Factory 2' },
    defaultApprover: 'Asst. Manager WT',
    purchasingApprover: 'Indra Ari Yudhanto'
  },
  SPARE_PART_MOLD: {
    key: 'SPARE_PART_MOLD',
    name: 'Spare Part & Mold',
    shortName: 'Spare Part & Mold',
    picDept: 'PPC Dept.',
    landingPage: '/input-in-sparepart-mold.html',
    factoryNames: { GB1: 'Factory 1', GB2: 'Factory 2' },
    defaultSupplier: { GB1: 'HIG Supplier Factory 1', GB2: 'HIG Supplier Factory 2' },
    staffName: { GB1: 'Linda Apriyani', GB2: 'Bella Sri Wahyuni' },
    defaultApprover: 'Budi Hartoko'
  },
  RAW_MATERIAL: {
    key: 'RAW_MATERIAL',
    name: 'Raw Material Sample',
    shortName: 'Import Sample',
    picDept: 'WT Dept.',
    landingPage: '/input-in-raw-material.html',
    factoryNames: { GB1: 'Factory 1', GB2: 'Factory 2' },
    defaultSupplier: { GB1: 'Raw Material Supplier Factory 1', GB2: 'Raw Material Supplier Factory 2' },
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

function normalizeFactoryKey(val) {
  const s = String(val ?? '').trim().toUpperCase();
  if (
    s === 'GB2' ||
    s === 'II' ||
    s === '2' ||
    s === 'J32EQ' ||
    s === 'WTGB2' ||
    s === 'FACTORY II' ||
    s === 'FACTORY 2' ||
    s === 'FACTORY2' ||
    s === 'FACTORY GOLF BALL 2'
  ) {
    return 'GB2';
  }
  return 'GB1';
}

function formatFactoryRoman(factoryKey) {
  return normalizeFactoryKey(factoryKey) === 'GB2' ? 'II' : 'I';
}

function formatCleanFactoryName(factoryKey) {
  return normalizeFactoryKey(factoryKey) === 'GB2' ? 'Factory 2' : 'Factory 1';
}

function getCleanFactoryLabel(factoryKey, sysCfg = getActiveSystemConfig()) {
  const key = normalizeFactoryKey(factoryKey);
  return sysCfg?.factoryNames?.[key] || formatCleanFactoryName(key);
}

function formatSystemFactoryHeader(pageTitle, factoryKey, sysCfg = getActiveSystemConfig()) {
  const sysName = sysCfg?.shortName || sysCfg?.name || 'Export Sample';
  const facLabel = getCleanFactoryLabel(factoryKey, sysCfg);
  return pageTitle ? `${pageTitle} ${sysName} — ${facLabel}` : `${sysName} — ${facLabel}`;
}

function isGB2User(user) {
  const subRole = String(user?.sub_role || '').trim().toLowerCase();
  const factoryCode = String(user?.factory_code || '').trim().toUpperCase();
  const username = String(user?.username || '').trim().toLowerCase();
  return subRole === 'gb2' || factoryCode === 'II' || factoryCode === 'GB2' || username === 'staff_gb2';
}

function isPurchasingAdminUser(user) {
  const role = String(user?.role || '').trim().toLowerCase();
  return role === 'admin' || role === 'admin-purchasing' || role === 'admin_purchasing';
}

function isPurchasingAtasanUser(user) {
  const role = String(user?.role || '').trim().toLowerCase();
  return role === 'atasan_purchasing' || role === 'atasan-purchasing' || role === 'purchasing_atasan';
}

function canUserAccessAllFactories(user) {
  const role = String(user?.role || 'staff').trim().toLowerCase();
  return isPurchasingAdminUser(user) || isPurchasingAtasanUser(user) || role === 'atasan';
}

function getUserLockedFactory(user) {
  if (canUserAccessAllFactories(user)) return null;
  return isGB2User(user) ? 'GB2' : 'GB1';
}

function isDocInFactoryScope(doc, factoryFilter, user) {
  const docFactory = normalizeFactoryKey(
    doc?.factory_key || doc?.factory_code || doc?.factoryCode || doc?.factory || 'GB1'
  );
  const lockedFactory = getUserLockedFactory(user);
  if (lockedFactory) {
    return docFactory === lockedFactory;
  }
  const filterVal = String(factoryFilter || 'ALL').trim().toUpperCase();
  if (!filterVal || filterVal === 'ALL') return true;
  return docFactory === normalizeFactoryKey(filterVal);
}

// Format standar Badge Role di Topbar: "Nama role | Nama Dept"
function formatTopbarRoleBadge(user, sysCfg = getActiveSystemConfig()) {
  if (!user) return 'Role | Dept.';

  const role = String(user.role || '').trim().toLowerCase();
  const deptName = user.dept_name || (
    (isPurchasingAdminUser(user) || isPurchasingAtasanUser(user))
      ? 'Purchasing Dept.'
      : (sysCfg?.picDept || 'WT Dept.')
  );

  let roleLabel = String(user.role_label || user.display_name || '').trim();
  if (!roleLabel) {
    if (isPurchasingAdminUser(user)) {
      roleLabel = 'Admin';
    } else if (isPurchasingAtasanUser(user)) {
      roleLabel = 'Atasan Purchasing';
    } else if (role === 'atasan') {
      roleLabel = sysCfg?.key === 'SPARE_PART_MOLD' ? 'Atasan PPC' : 'Atasan WT';
    } else {
      roleLabel = isGB2User(user) ? 'Staff GB2' : 'Staff GB1';
    }
  }

  return `${roleLabel} | ${deptName}`;
}

function getSidebarMenusForUser(user, systemKey) {
  const role = String(user?.role || 'staff').toLowerCase();

  if (isPurchasingAtasanUser(user)) {
    return [
      { href: '/dashboard.html', label: '📊 Dashboard Operasional', key: 'dashboard' },
      { href: '/invoice-packing-list.html', label: '🧾 Invoice & Packing List', key: 'invoice-pl' },
      { href: '/awb-peb.html', label: '✈️ Export Progress & Billing', key: 'awb-peb' },
      { href: '/report-export.html', label: '📈 Report Export', key: 'report-export' },
      { href: '/report.html', label: '📑 Report Data Barang', key: 'report' },
      { href: '/data-movement.html', label: '🔄 Data Movement Barang', key: 'movement' },
      { href: '/stock-opname.html', label: '📋 Stock Opname', key: 'stock-opname' },
      { href: '/master-data.html', label: '🗄️ Master Data', key: 'master-data' }
    ];
  }

  if (role === 'atasan') {
    return [
      { href: '/dashboard.html', label: '📊 Dashboard Operasional', key: 'dashboard' },
      { href: '/report.html', label: '📑 Report Data Barang', key: 'report' },
      { href: '/data-movement.html', label: '🔄 Data Movement Barang', key: 'movement' },
      { href: '/stock-opname.html', label: '📋 Stock Opname', key: 'stock-opname' },
      { href: '/master-data.html', label: '🗄️ Master Data', key: 'master-data' }
    ];
  }

  if (isPurchasingAdminUser(user)) {
    return [
      { href: '/dashboard.html', label: '📊 Dashboard Operasional', key: 'dashboard' },
      { href: '/invoice-packing-list.html', label: '🧾 Invoice & Packing List', key: 'invoice-pl' },
      { href: '/awb-peb.html', label: '✈️ Export Progress & Billing', key: 'awb-peb' },
      { href: '/report-export.html', label: '📈 Report Export', key: 'report-export' },
      { href: '/report.html', label: '📑 Report Data Barang', key: 'report' },
      { href: '/data-movement.html', label: '🔄 Data Movement Barang', key: 'movement' },
      { href: '/stock-opname.html', label: '📋 Stock Opname', key: 'stock-opname' },
      { href: '/master-data.html', label: '🗄️ Master Data', key: 'master-data' }
    ];
  }

  if (systemKey === 'RAW_MATERIAL') {
    return [
      { href: '/dashboard.html', label: '📊 Dashboard Operasional', key: 'dashboard' },
      { href: '/input-in-raw-material.html', label: '📥 Database Barang IN', key: 'rm-in' },
      { href: '/input-out-raw-material.html', label: '📤 Database Barang OUT', key: 'rm-out' },
      { href: '/report.html', label: '📑 Report Data Barang', key: 'report' },
      { href: '/data-movement.html', label: '🔄 Data Movement Barang', key: 'movement' },
      { href: '/stock-opname.html', label: '📋 Stock Opname', key: 'stock-opname' },
      { href: '/master-data.html', label: '🗄️ Master Data', key: 'master-data' }
    ];
  }

  if (systemKey === 'SPARE_PART_MOLD') {
    return [
      { href: '/dashboard.html', label: '📊 Dashboard Operasional', key: 'dashboard' },
      { href: '/input-in-sparepart-mold.html', label: '📥 Database Barang IN', key: 'spm-in' },
      { href: '/input-out-sparepart-mold.html', label: '📤 Database Barang OUT', key: 'spm-out' },
      { href: '/report.html', label: '📑 Report Data Barang', key: 'report' },
      { href: '/data-movement.html', label: '🔄 Data Movement Barang', key: 'movement' },
      { href: '/stock-opname.html', label: '📋 Stock Opname', key: 'stock-opname' },
      { href: '/master-data.html', label: '🗄️ Master Data', key: 'master-data' }
    ];
  }

  return [
    { href: '/dashboard.html', label: '📊 Dashboard Operasional', key: 'dashboard' },
    { href: '/input-in.html', label: '📥 Database Barang IN', key: 'input-in' },
    { href: '/input-out.html', label: '📤 Database Barang OUT', key: 'input-out' },
    { href: '/report.html', label: '📑 Report Data Barang', key: 'report' },
    { href: '/data-movement.html', label: '🔄 Data Movement Barang', key: 'movement' },
    { href: '/stock-opname.html', label: '📋 Stock Opname', key: 'stock-opname' },
    { href: '/master-data.html', label: '🗄️ Master Data', key: 'master-data' }
  ];
}

function toTitleCaseLabel(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/\b([a-z])/g, (_, ch) => ch.toUpperCase());
}

function formatSidebarPortalFactoryTitle(user, sysCfg) {
  const systemLabel = sysCfg?.shortName || toTitleCaseLabel(sysCfg?.name || 'Export Sample');

  if (canUserAccessAllFactories(user)) {
    return `${systemLabel} | Factory 1 & 2`;
  }

  return `${systemLabel} | ${isGB2User(user) ? 'Factory 2' : 'Factory 1'}`;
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
  const isGB2 = normalizeFactoryKey(factoryKey) === 'GB2';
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

function formatYY(dateStr) {
  const d = dateStr ? new Date(dateStr + 'T00:00:00') : new Date();
  return String(d.getFullYear()).slice(-2);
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
  const fKey = normalizeFactoryKey(factoryKey);
  let maxSeq = 0;
  (existingDocs || []).forEach((doc) => {
    if ((doc.system_key || 'FINISHED_GOODS') !== systemKey) return;
    if (normalizeFactoryKey(doc.factory_key || 'GB1') !== fKey) return;
    const seq = Number(doc.seq_number || 0);
    if (!Number.isNaN(seq) && seq > maxSeq) maxSeq = seq;
  });
  return String(maxSeq + 1).padStart(3, '0');
}

// Finished Goods: IN-I-26-001 / OUT-I-26-001 / SCR-I-26-001 / MTP-I-26-001 (II untuk Factory 2)
function buildFinishedGoodsDocNumber({ factoryKey, dateStr, seqStr, direction, outType }) {
  const roman = formatFactoryRoman(factoryKey);
  const yy = formatYY(dateStr);
  const cleanSeq = String(seqStr || '').trim();
  const seq = cleanSeq ? cleanSeq.padStart(3, '0') : '';
  let prefix = 'IN';
  if (String(direction || '').toUpperCase() === 'OUT') {
    if (outType === 'scrap') prefix = 'SCR';
    else if (outType === 'move_produksi') prefix = 'MTP';
    else prefix = 'OUT';
  }
  return seq ? `${prefix}-${roman}-${yy}-${seq}` : `${prefix}-${roman}-${yy}`;
}

// Purchasing Invoice & Packing List: INV-I-26-001 / INV-II-26-001
function buildPurchasingInvoiceNumber({ factoryKey, dateStr, seqStr }) {
  const roman = formatFactoryRoman(factoryKey);
  const yy = formatYY(dateStr);
  const cleanSeq = String(seqStr || '').trim();
  const seq = cleanSeq ? cleanSeq.padStart(3, '0') : '001';
  return `INV-${roman}-${yy}-${seq}`;
}

// Kalkulasi otomatis ETD (+7 hari dari Stuffing) & ETA (+2 hari dari ETD)
function calculateShipmentSchedule(stuffingDateStr) {
  if (!stuffingDateStr) return { stuffing: '', etd: '', eta: '' };
  const addDays = (baseIso, days) => {
    const d = new Date(baseIso + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return '';
    d.setDate(d.getDate() + days);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };
  const etd = addDays(stuffingDateStr, 7);
  const eta = etd ? addDays(etd, 2) : '';
  return { stuffing: stuffingDateStr, etd, eta };
}

// Spare Part & Mold: J31EQ2612-001-HIG1201-IN / -OUT (J32EQ untuk Factory 2)
function buildSparePartDocNumber({ factoryKey, dateStr, seqStr, invoiceNo, direction }) {
  const isGB2 = normalizeFactoryKey(factoryKey) === 'GB2';
  const facCode = isGB2 ? 'J32EQ' : 'J31EQ';
  const yymm = formatYYMM(dateStr);
  const cleanSeq = String(seqStr || '').trim();
  const seq = cleanSeq ? cleanSeq.padStart(3, '0') : '';
  const cleanInv = String(invoiceNo || '').trim().toUpperCase().replace(/\s+/g, '');
  const dirTag = String(direction || '').toUpperCase() === 'OUT' ? '-OUT' : '-IN';
  const head = seq ? `${facCode}${yymm}-${seq}` : `${facCode}${yymm}`;
  return cleanInv ? `${head}-${cleanInv}${dirTag}` : `${head}${dirTag}`;
}

// Raw Material Sample: WTGB1261204-001-HIG1201-IN / -OUT (WTGB2 untuk Factory 2)
function buildRawMaterialDocNumber({ factoryKey, dateStr, seqStr, invoiceNo, direction }) {
  const isGB2 = normalizeFactoryKey(factoryKey) === 'GB2';
  const facCode = isGB2 ? 'WTGB2' : 'WTGB1';
  const yymmdd = formatYYMMDD(dateStr);
  const cleanSeq = String(seqStr || '').trim();
  const seq = cleanSeq ? cleanSeq.padStart(3, '0') : '';
  const cleanInv = String(invoiceNo || '').trim().toUpperCase().replace(/\s+/g, '');
  const dirTag = String(direction || '').toUpperCase() === 'OUT' ? '-OUT' : '-IN';
  const head = seq ? `${facCode}${yymmdd}-${seq}` : `${facCode}${yymmdd}`;
  return cleanInv ? `${head}-${cleanInv}${dirTag}` : `${head}${dirTag}`;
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
