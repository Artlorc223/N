import { useState } from 'react';
import Header from '../components/Header';
import { getSettings, updateSettings, resetAllData } from '../utils/storage';
import { Save, RotateCcw } from 'lucide-react';

export default function SettingsPage() {
    const [settings, setSettings] = useState(getSettings());
    const handleSave = () => { updateSettings(settings); alert('تم الحفظ'); };
    const handleReset = () => { if (confirm('إعادة تعيين جميع البيانات؟')) { resetAllData(); window.location.reload(); } };

    return (
        <>
            <Header title="الإعدادات" subtitle="إعدادات النظام" />
            <div className="page-content">
                <h2 className="page-title" style={{ marginBottom: '24px' }}>الإعدادات</h2>
                <div className="card" style={{ marginBottom: '24px' }}><div className="card-header"><span className="card-title">الإعدادات العامة</span></div><div className="card-body">
                    <div className="form-group"><label className="form-label">اسم النظام</label><input className="form-input" value={settings.systemName || ''} onChange={e => setSettings({ ...settings, systemName: e.target.value })} /></div>
                    <div className="form-group"><label className="form-label">اسم المنظمة</label><input className="form-input" value={settings.organizationName || ''} onChange={e => setSettings({ ...settings, organizationName: e.target.value })} /></div>
                    <button className="btn btn-primary" onClick={handleSave}><Save size={16} /> حفظ الإعدادات</button>
                </div></div>
                <div className="card"><div className="card-header"><span className="card-title" style={{ color: 'var(--danger)' }}>منطقة الخطر</span></div><div className="card-body">
                    <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '16px' }}>إعادة تعيين جميع البيانات إلى الحالة الافتراضية. هذا الإجراء لا يمكن التراجع عنه.</p>
                    <button className="btn btn-danger" onClick={handleReset}><RotateCcw size={16} /> إعادة تعيين</button>
                </div></div>
            </div>
        </>
    );
}
