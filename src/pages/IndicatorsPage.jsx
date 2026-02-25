import { useState, useMemo } from 'react';
import Header from '../components/Header';
import AxisIcon from '../components/AxisIcon';
import { getIndicators, addIndicator, updateIndicator, deleteIndicator, toggleIndicator, AXES } from '../utils/storage';
import { Plus, Edit3, Trash2, Search, ToggleLeft, ToggleRight } from 'lucide-react';

export default function IndicatorsPage() {
    const [indicators, setIndicators] = useState(getIndicators());
    const [search, setSearch] = useState('');
    const [axisFilter, setAxisFilter] = useState('all');
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ name: '', axis: 'operations', target: '', direction: '≥', unit: '%', weight: 1 });
    const refresh = () => setIndicators(getIndicators());

    const filtered = useMemo(() => indicators.filter(i => (axisFilter === 'all' || i.axis === axisFilter) && (search === '' || i.name.toLowerCase().includes(search.toLowerCase()))), [indicators, search, axisFilter]);

    const openAdd = () => { setEditing(null); setForm({ name: '', axis: 'operations', target: '', direction: '≥', unit: '%', weight: 1 }); setShowModal(true); };
    const openEdit = (ind) => { setEditing(ind); setForm({ name: ind.name, axis: ind.axis, target: ind.target, direction: ind.direction || '≥', unit: ind.unit || '%', weight: ind.weight || 1 }); setShowModal(true); };
    const handleSave = () => { if (!form.name) return; if (editing) { updateIndicator(editing.id, form); } else { addIndicator(form); } setShowModal(false); refresh(); };
    const handleDelete = (id) => { if (confirm('هل أنت متأكد من الحذف؟')) { deleteIndicator(id); refresh(); } };
    const handleToggle = (id) => { toggleIndicator(id); refresh(); };

    return (
        <>
            <Header title="إدارة المؤشرات" subtitle="إضافة وتعديل المؤشرات التشغيلية" />
            <div className="page-content">
                <div className="page-header">
                    <div><h2 className="page-title">المؤشرات ({filtered.length})</h2></div>
                    <button className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={16} /> إضافة مؤشر</button>
                </div>
                <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                    <div className="global-search" style={{ maxWidth: '300px' }}><Search size={16} /><input placeholder="بحث..." value={search} onChange={e => setSearch(e.target.value)} /></div>
                    <select className="form-select" value={axisFilter} onChange={e => setAxisFilter(e.target.value)} style={{ width: '220px' }}>
                        <option value="all">جميع المحاور</option>
                        {Object.entries(AXES).map(([k, a]) => <option key={k} value={k}>{a.name}</option>)}
                    </select>
                </div>
                <div className="card"><div className="table-container" style={{ border: 'none' }}>
                    <table className="table"><thead><tr><th>#</th><th>المؤشر</th><th>المحور</th><th>المستهدف</th><th>الوحدة</th><th>الحالة</th><th>إجراء</th></tr></thead>
                        <tbody>{filtered.map((ind, i) => (
                            <tr key={ind.id} style={{ opacity: ind.active ? 1 : 0.5 }}><td style={{ fontSize: '12px' }}>{i + 1}</td><td style={{ fontWeight: '500', fontSize: '13px', maxWidth: '300px' }}>{ind.name}</td>
                                <td><span className="badge badge-gray" style={{ fontSize: '10px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}><AxisIcon name={AXES[ind.axis]?.icon} size={12} color={AXES[ind.axis]?.color} /> {AXES[ind.axis]?.name || ind.axis}</span></td>
                                <td style={{ fontSize: '13px' }}>{ind.direction} {ind.target}</td><td style={{ fontSize: '13px' }}>{ind.unit}</td>
                                <td><button onClick={() => handleToggle(ind.id)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>{ind.active ? <ToggleRight size={20} color="var(--success)" /> : <ToggleLeft size={20} color="var(--text-muted)" />}</button></td>
                                <td><div style={{ display: 'flex', gap: '4px' }}><button className="btn btn-secondary btn-sm" onClick={() => openEdit(ind)} style={{ padding: '4px 8px' }}><Edit3 size={14} /></button><button className="btn btn-danger btn-sm" onClick={() => handleDelete(ind.id)} style={{ padding: '4px 8px' }}><Trash2 size={14} /></button></div></td>
                            </tr>
                        ))}</tbody></table>
                </div></div>

                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal" onClick={e => e.stopPropagation()}>
                            <div className="modal-header"><span className="modal-title">{editing ? 'تعديل مؤشر' : 'إضافة مؤشر'}</span><button className="modal-close" onClick={() => setShowModal(false)}>✕</button></div>
                            <div className="modal-body">
                                <div className="form-group"><label className="form-label">اسم المؤشر</label><input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                                <div className="form-row">
                                    <div className="form-group"><label className="form-label">المحور</label><select className="form-select" value={form.axis} onChange={e => setForm({ ...form, axis: e.target.value })}>{Object.entries(AXES).map(([k, a]) => <option key={k} value={k}>{a.name}</option>)}</select></div>
                                    <div className="form-group"><label className="form-label">المستهدف</label><input className="form-input" type="number" value={form.target} onChange={e => setForm({ ...form, target: parseFloat(e.target.value) || 0 })} /></div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group"><label className="form-label">الاتجاه</label><select className="form-select" value={form.direction} onChange={e => setForm({ ...form, direction: e.target.value })}><option value="≥">أكبر أو يساوي</option><option value="≤">أقل أو يساوي</option><option value="=">يساوي</option></select></div>
                                    <div className="form-group"><label className="form-label">الوحدة</label><input className="form-input" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} /></div>
                                </div>
                            </div>
                            <div className="modal-footer"><button className="btn btn-primary" onClick={handleSave}>حفظ</button><button className="btn btn-secondary" onClick={() => setShowModal(false)}>إلغاء</button></div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
