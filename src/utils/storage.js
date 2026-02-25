import operationalData from '../data/operational_data.json';

export const STORAGE_KEYS = {
    USERS: 'ews_users', INDICATORS: 'ews_indicators', DATA_ENTRIES: 'ews_data_entries',
    AUDIT_LOG: 'ews_audit_log', SETTINGS: 'ews_settings', CURRENT_USER: 'ews_current_user',
};

export const AXES = {
    operations: { id: 'operations', name: 'تقديم الرعاية الصحية', color: '#2E7D32', icon: 'Heart' },
    staff: { id: 'staff', name: 'الموارد البشرية', color: '#1565C0', icon: 'Users' },
    finance: { id: 'finance', name: 'المالية', color: '#E65100', icon: 'Banknote' },
    digital: { id: 'digital', name: 'التقنية والتحول الرقمي', color: '#6A1B9A', icon: 'Monitor' },
    ccm: { id: 'ccm', name: 'إدارة التغيير', color: '#00838F', icon: 'RefreshCw' },
    quality: { id: 'quality', name: 'الجودة والتميز المؤسسي', color: '#AD1457', icon: 'Award' },
    supply: { id: 'supply', name: 'سلسلة الإمداد', color: '#4E342E', icon: 'Package' },
    training: { id: 'training', name: 'التدريب والشؤون الأكاديمية', color: '#FF6F00', icon: 'GraduationCap' },
};

const DEFAULT_USERS = [
    { id: 'user_001', username: 'admin', password: 'admin123', name: 'مدير النظام', role: 'admin', active: true },
    { id: 'user_002', username: 'exec', password: 'exec123', name: 'المدير التنفيذي', role: 'executive', active: true },
];

const DEFAULT_SETTINGS = { systemName: 'نظام الإنذار المبكر', organizationName: 'تجمع تبوك الصحي', currentPeriod: '2025-09' };

export function initializeData() {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
    if (!localStorage.getItem(STORAGE_KEYS.INDICATORS)) localStorage.setItem(STORAGE_KEYS.INDICATORS, JSON.stringify(operationalData.indicators));
    if (!localStorage.getItem(STORAGE_KEYS.DATA_ENTRIES)) localStorage.setItem(STORAGE_KEYS.DATA_ENTRIES, JSON.stringify(operationalData.dataEntries));
    if (!localStorage.getItem(STORAGE_KEYS.AUDIT_LOG)) localStorage.setItem(STORAGE_KEYS.AUDIT_LOG, JSON.stringify([]));
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
}

export function authenticate(username, password) {
    const users = getUsers();
    const user = users.find(u => u.username === username && u.password === password && u.active);
    if (user) {
        const { password: _, ...safeUser } = user;
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(safeUser));
        addAuditEntry('تسجيل دخول', `قام ${user.name} بتسجيل الدخول`, user.name);
        return { success: true, user: safeUser };
    }
    return { success: false, error: 'اسم المستخدم أو كلمة المرور غير صحيحة' };
}
export function getCurrentUser() { const d = localStorage.getItem(STORAGE_KEYS.CURRENT_USER); return d ? JSON.parse(d) : null; }
export function logoutUser() { localStorage.removeItem(STORAGE_KEYS.CURRENT_USER); }

export function getUsers() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]'); }
export function addUser(user) { const users = getUsers(); const n = { ...user, id: 'user_' + Date.now() }; users.push(n); localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users)); addAuditEntry('إضافة مستخدم', `تمت إضافة: ${user.name}`); return n; }
export function updateUser(id, updates) { const users = getUsers(); const i = users.findIndex(u => u.id === id); if (i !== -1) { if (!updates.password) updates.password = users[i].password; users[i] = { ...users[i], ...updates }; localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users)); } }
export function deleteUser(id) { localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(getUsers().filter(u => u.id !== id))); }

export function getIndicators() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.INDICATORS) || '[]'); }
export function getActiveIndicators() { return getIndicators().filter(i => i.active); }
export function addIndicator(ind) { const all = getIndicators(); const n = { ...ind, id: 'ind_' + Date.now(), active: true }; all.push(n); localStorage.setItem(STORAGE_KEYS.INDICATORS, JSON.stringify(all)); return n; }
export function updateIndicator(id, up) { const all = getIndicators(); const i = all.findIndex(x => x.id === id); if (i !== -1) { all[i] = { ...all[i], ...up }; localStorage.setItem(STORAGE_KEYS.INDICATORS, JSON.stringify(all)); } }
export function deleteIndicator(id) { localStorage.setItem(STORAGE_KEYS.INDICATORS, JSON.stringify(getIndicators().filter(i => i.id !== id))); }
export function toggleIndicator(id) { const all = getIndicators(); const i = all.findIndex(x => x.id === id); if (i !== -1) { all[i].active = !all[i].active; localStorage.setItem(STORAGE_KEYS.INDICATORS, JSON.stringify(all)); } }

export function getDataEntries() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.DATA_ENTRIES) || '[]'); }
export function addDataEntry(entry) { const all = getDataEntries(); const n = { ...entry, id: 'entry_' + Date.now(), timestamp: new Date().toISOString() }; all.push(n); localStorage.setItem(STORAGE_KEYS.DATA_ENTRIES, JSON.stringify(all)); return n; }
export function getAvailablePeriods() { return [...new Set(getDataEntries().map(e => e.period))].sort().reverse(); }

export function getAuditLog() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.AUDIT_LOG) || '[]'); }
export function addAuditEntry(action, details, userName) { const log = getAuditLog(); log.unshift({ id: 'audit_' + Date.now(), action, details, user: userName || getCurrentUser()?.name || 'النظام', timestamp: new Date().toISOString() }); localStorage.setItem(STORAGE_KEYS.AUDIT_LOG, JSON.stringify(log)); }

export function getSettings() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || '{}'); }
export function updateSettings(s) { localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(s)); }
export function resetAllData() { Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k)); initializeData(); }

export function getArabicMonth(period) {
    const m = { '01': 'يناير', '02': 'فبراير', '03': 'مارس', '04': 'أبريل', '05': 'مايو', '06': 'يونيو', '07': 'يوليو', '08': 'أغسطس', '09': 'سبتمبر', '10': 'أكتوبر', '11': 'نوفمبر', '12': 'ديسمبر' };
    if (!period) return ''; const [y, mo] = period.split('-'); return `${m[mo] || mo} ${y}`;
}
export function formatDate(d) { if (!d) return ''; return new Date(d).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
