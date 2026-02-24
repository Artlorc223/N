import { useState, useMemo } from 'react';
import Header from '../components/Header';
import { getIndicators, getDataEntries, addDataEntry, getAvailablePeriods, getArabicMonth, AXES } from '../utils/storage';
import { Plus, Database } from 'lucide-react';

export default function DataPage() {
    const [entries, setEntries] = useState(getDataEntries());
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ indicatorId: '', value: '', period: '2025-09', notes: '' });
    const indicators = getIndicators();
    const periods = getAvailablePeriods();
    const refresh = () => setEntries(getDataEntries());

    const handleSave = () => {
        if (!form.indicatorId || form.value === '') return;
        addDataEntry({ ...form, value: parseFloat(form.value) });
        setShowModal(false); setForm({ indicatorId: '', value: '', period: '2025-09', notes: '' }); refresh();
    };

    const sorted = useMemo(() => [...entries].sort((a, b) => new Date(b.createdAt || b.timestamp || 0) - new Date(a.createdAt || a.timestamp || 0)), [entries]);

    return (
        <>
            <Header title="إدخال البيانات" subtitle="إدخال وتعديل بيانات المؤشرات" />
            <div className="page-content">
                <div className="page-header">
                    <div><h2 className="page-title">البيانات ({entries.length})</h2><p className="page-subtitle">إدخالات بيانات المؤشرات التشغيلية</p></div>
                    <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}><Plus size={16} /> إدخال جديد</button>
                </div>
                <div className="card">
                    <div className="table-container" style={{ maxHeight: '600px', overflowY: 'auto', border: 'none' }}>
                        <table className="table">
                            <thead><tr><th>#</th><th>المؤشر</th><th>القيمة</th><th>الفترة</th><th>التاريخ</th></tr></thead>
                            <tbody>
                                {sorted.slice(0, 200).map((e, i) => {
                                    const ind = indicators.find(x => x.id === e.indicatorId);
                                    return (
                                        <tr key={e.id}><td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{i + 1}</td>
                                            <td style={{ fontSize: '13px', fontWeight: '500', maxWidth: '300px' }}>{ind?.name || e.indicatorId}</td>
                                            <td style={{ fontWeight: '600' }}>{e.value}</td>
                                            <td>{getArabicMonth(e.period)}</td>
                                            <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{e.createdBy || '—'}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>

                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal" onClick={e => e.stopPropagation()}>
                            <div className="modal-header"><span className="modal-title">إدخال بيانات جديد</span><button className="modal-close" onClick={() => setShowModal(false)}>✕</button></div>
                            <div className="modal-body">
                                <div className="form-group"><label className="form-label">المؤشر</label>
                                    <select className="form-select" value={form.indicatorId} onChange={e => setForm({ ...form, indicatorId: e.target.value })}>
                                        <option value="">اختر مؤشراً</option>
                                        {indicators.map(ind => <option key={ind.id} value={ind.id}>{ind.name}</option>)}
                                    </select>
                                </div>
                                <div className="form-row">
                                    <div className="form-group"><label className="form-label">القيمة</label><input className="form-input" type="number" value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} /></div>
                                    <div className="form-group"><label className="form-label">الفترة</label><input className="form-input" type="month" value={form.period} onChange={e => setForm({ ...form, period: e.target.value })} /></div>
                                </div>
                                <div className="form-group"><label className="form-label">ملاحظات</label><textarea className="form-textarea" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}></textarea></div>
                            </div>
                            <div className="modal-footer"><button className="btn btn-primary" onClick={handleSave}>حفظ</button><button className="btn btn-secondary" onClick={() => setShowModal(false)}>إلغاء</button></div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
