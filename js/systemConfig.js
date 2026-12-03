// Konfigurasi per sistem: kode, prefix, staff/atasan default, dll.
export const SYSTEM_CONFIG = {
  finished_goods: {
    label: 'Finished Goods',
    dept: 'WTGB',
    factories: {
      GB1: { factory_code: 'GB1', staff: null, atasan: null },
      GB2: { factory_code: 'GB2', staff: null, atasan: null }
    },
    docIn: { prefix: 'IN', suffix: null },
    docOut: { prefix: 'OUT', suffix: null }
  },
  raw_material: {
    label: 'Raw Material Sample',
    dept: 'WTGB',
    factories: {
      GB1: { factory_code: 'WTGB1', staff: 'Ira Sugiawati', atasan: 'Dinar Panji' },
      GB2: { factory_code: 'WTGB2', staff: 'Ira Sugiawati', atasan: 'Dinar Panji' }
    },
    // format: WTGB1 + 261009 (yymmdd) + '-' + seq + '-' + invoice + '-' + IN/OUT
    docIn:  { prefix: 'IN',  template: '{fc}{yymmdd}-{seq}-{invoice}-IN' },
    docOut: { prefix: 'OUT', template: '{fc}{yymmdd}-{seq}-{invoice}-OUT', docName: 'Consumption Report' },
    docInName: 'Receiving Report'
  },
  sparepart_mold: {
    label: 'Spare Part & Mold',
    dept: 'PPC',
    factories: {
      GB1: { factory_code: 'J31EQ', staff: 'Linda Apriyani', atasan: 'Budi Hartoko' },
      GB2: { factory_code: 'J32EQ', staff: 'Bella Sri Wahyuni', atasan: 'Budi Hartoko' }
    },
    // format: J31EQ + 2610 (yymm) + '-' + seq + '-' + supplier/ref
    docIn:  { prefix: 'IN',  template: '{fc}{yymm}-{seq}-{ref}' },
    docOut: { prefix: 'OUT', template: '{fc}{yymm}-{seq}-{ref}', docName: 'Consumption Report' },
    docInName: 'Receiving Report',
    // Mold & Spare Part punya sequence sinkron, dibedakan oleh IN/OUT
    sharedSequence: true
  }
};

export function getActiveSystem() {
  return localStorage.getItem('active_system') || 'finished_goods';
}
export function getSystemConfig() {
  return SYSTEM_CONFIG[getActiveSystem()];
}
export function resolveFactoryForUser(user) {
  const cfg = getSystemConfig();
  const subRole = String(user?.sub_role || '').toLowerCase();
  const fc = String(user?.factory_code || '').toUpperCase();
  if (subRole === 'gb2' || fc === 'II' || fc === 'GB2' || fc === 'GB2') return cfg.factories.GB2;
  return cfg.factories.GB1;
}
export function generateDocNo(systemKey, factoryKey, type, { invoice, ref, date }) {
  const cfg = SYSTEM_CONFIG[systemKey];
  const fac = cfg.factories[factoryKey];
  const d = date ? new Date(date) : new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const seq = String(getNextSequence(systemKey, factoryKey, type)).padStart(3, '0');
  const suffix = ref || invoice || 'XXX';
  if (systemKey === 'raw_material') {
    return `${fac.factory_code}${yy}${mm}${dd}-${seq}-${suffix}-${type === 'IN' ? 'IN' : 'OUT'}`;
  }
  // sparepart_mold
  return `${fac.factory_code}${yy}${mm}-${seq}-${suffix}`;
}
function getNextSequence(systemKey, factoryKey, type) {
  // Untuk sparepart_mold: shared sequence antar IN/OUT
  // Untuk raw_material: sequence per IN/OUT bisa sinkron juga
  const key = `seq_${systemKey}_${factoryKey}`;
  const cur = parseInt(localStorage.getItem(key) || '0', 10) + 1;
  localStorage.setItem(key, String(cur));
  return cur;
}
