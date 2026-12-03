const SYSTEM_CONFIGS = {
  FINISHED_GOODS: {
    key: 'FINISHED_GOODS',
    name: 'Finished Goods (Golf Ball Sample)',
    picDept: 'WTGB Dept.',
    landingPage: '/dashboard.html',
    factoryCodes: {
      GB1: 'GB1',
      GB2: 'GB2'
    },
    defaultSupplier: {
      GB1: 'Customer / Sample GB1',
      GB2: 'Customer / Sample GB2'
    },
    staffName: {
      GB1: 'Staff WTGB GB1',
      GB2: 'Staff WTGB GB2'
    },
    defaultApprover: 'Asst. Manager WTGB'
  },
  SPARE_PART_MOLD: {
    key: 'SPARE_PART_MOLD',
    name: 'Spare Part & Mold',
    picDept: 'PPC Dept.',
    landingPage: '/input-in-sparepart-mold.html',
    factoryCodes: {
      GB1: 'J31EQ',
      GB2: 'J32EQ'
    },
    defaultSupplier: {
      GB1: 'HIG Supplier GB1',
      GB2: 'HIG Supplier GB2'
    },
    staffName: {
      GB1: 'Linda Apriyani',
      GB2: 'Bella Sri Wahyuni'
    },
    defaultApprover: 'Budi Hartoko'
  },
  RAW_MATERIAL: {
    key: 'RAW_MATERIAL',
    name: 'Raw Material Sample',
    picDept: 'WTGB Dept.',
    landingPage: '/raw-material-sample.html',
    factoryCodes: {
      GB1: 'WTGB1',
      GB2: 'WTGB2'
    },
    defaultSupplier: {
      GB1: 'Raw Material Supplier GB1',
      GB2: 'Raw Material Supplier GB2'
    },
    staffName: {
      GB1: 'Ira Sugiawati',
      GB2: 'Ira Sugiawati'
    },
    defaultApprover: 'Dinar Panji'
  }
};

function getActiveSystemKey() {
  try {
    const u = JSON.parse(localStorage.getItem('current_user') || 'null');
    return u?.system_key || localStorage.getItem('active_system') || 'SPARE_PART_MOLD';
  } catch (_) {
    return 'SPARE_PART_MOLD';
  }
}

function getActiveSystemConfig() {
  const key = getActiveSystemKey();
  return SYSTEM_CONFIGS[key] || SYSTEM_CONFIGS.SPARE_PART_MOLD;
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

/**
 * Sequence sinkron antar IN & OUT per sistem + factory, namun tetap dibedakan suffix -IN / -OUT
 */
function getNextSyncedSequence(systemKey, factoryKey, existingDocs = []) {
  let maxSeq = 0;
  (existingDocs || []).forEach((doc) => {
    if ((doc.system_key || 'FINISHED_GOODS') !== systemKey) return;
    if ((doc.factory_key || 'GB1') !== factoryKey) return;
    const seq = Number(doc.seq_number || 0);
    if (!Number.isNaN(seq) && seq > maxSeq) {
      maxSeq = seq;
    }
  });
  return String(maxSeq + 1).padStart(3, '0');
}

/**
 * Format RR Spare Part & Mold:
 * Contoh: J31EQ2610-002-HIG1201 (atau + -IN / -OUT jika diperlukan pembeda sequence sinkron)
 */
function buildSparePartDocNumber({ factoryKey, dateStr, seqStr, invoiceNo, direction }) {
  const cfg = SYSTEM_CONFIGS.SPARE_PART_MOLD;
  const facCode = cfg.factoryCodes[factoryKey] || 'J31EQ';
  const yymm = formatYYMM(dateStr);
  const cleanInv = String(invoiceNo || 'INV001').trim().toUpperCase().replace(/\s+/g, '');
  const dirTag = direction === 'OUT' ? '-OUT' : '-IN';
  return `${facCode}${yymm}-${seqStr}-${cleanInv}${dirTag}`;
}

/**
 * Format Raw Material Sample:
 * Contoh: WTGB1261010-002-TEST-01-IN / WTGB1261010-002-TEST-01-OUT
 */
function buildRawMaterialDocNumber({ factoryKey, dateStr, seqStr, invoiceNo, direction }) {
  const cfg = SYSTEM_CONFIGS.RAW_MATERIAL;
  const facCode = cfg.factoryCodes[factoryKey] || 'WTGB1';
  const yymmdd = formatYYMMDD(dateStr);
  const cleanInv = String(invoiceNo || 'TEST-01').trim().toUpperCase().replace(/\s+/g, '');
  const dirTag = direction === 'OUT' ? 'OUT' : 'IN';
  return `${facCode}${yymmdd}-${seqStr}-${cleanInv}-${dirTag}`;
}

/**
 * Template RR / Consumption Report fleksibel mengikuti jumlah barang (items)
 */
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
      <td style="border:1px solid #334155;padding:6px;">${it.item_type || '-'}</td>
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
            <th>No</th>
            <th>Kategori</th>
            <th>Part Number</th>
            <th>Part Name</th>
            <th>Unit</th>
            <th>Qty</th>
            <th>Remarks</th>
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
