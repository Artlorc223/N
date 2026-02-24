import { useState } from 'react';
import Header from '../components/Header';
import { getUsers, addUser, updateUser, deleteUser } from '../utils/storage';
import { Plus, Edit3, Trash2, UserCheck, UserX } from 'lucide-react';

export default function UsersPage() {
    const [users, setUsers] = useState(getUsers());
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ username: '', password: '', name: '', role: 'executive', active: true });
    const refresh = () => setUsers(getUsers());

    const openAdd = () => { setEditing(null); setForm({ username: '', password: '', name: '', role: 'executive', active: true }); setShowModal(true); };
    const openEdit = (u) => { setEditing(u); setForm({ username: u.username, password: '', name: u.name, role: u.role, active: u.active }); setShowModal(true); };
    const handleSave = () => { if (!form.name || !form.username) return; if (editing) { updateUser(editing.id, form); } else { if (!form.password) return; addUser(form); } setShowModal(false); refresh(); };
    const handleDelete = (id) => { if (confirm('حذف المستخدم؟')) { deleteUser(id); refresh(); } };

    return (
        <>
            <Header title="المستخدمون" subtitle="إدارة مستخدمي النظام" />
            <div className="page-content">
                <div className="page-header"><div><h2 className="page-title">المستخدمون ({users.length})</h2></div><button className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={16} /> إضافة</button></div>
                <div className="card"><div className="table-container" style={{ border: 'none' }}>
                    <table className="table"><thead><tr><th>#</th><th>الاسم</th><th>المستخدم</th><th>الدور</th><th>الحالة</th><th>إجراء</th></tr></thead>
                        <tbody>{users.map((u, i) => (
                            <tr key={u.id}><td>{i + 1}</td><td style={{ fontWeight: '600' }}>{u.name}</td><td>{u.username}</td><td><span className="badge badge-info">{u.role === 'admin' ? 'مدير' : 'تنفيذي'}</span></td>
                                <td>{u.active ? <UserCheck size={16} color="var(--success)" /> : <UserX size={16} color="var(--danger)" />}</td>
                                <td><div style={{ display: 'flex', gap: '4px' }}><button className="btn btn-secondary btn-sm" onClick={() => openEdit(u)} style={{ padding: '4px 8px' }}><Edit3 size={14} /></button><button className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id)} style={{ padding: '4px 8px' }}><Trash2 size={14} /></button></div></td>
                            </tr>))}</tbody></table></div></div>

                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal" onClick={e => e.stopPropagation()}>
                            <div className="modal-header"><span className="modal-title">{editing ? 'تعديل' : 'إضافة'} مستخدم</span><button className="modal-close" onClick={() => setShowModal(false)}>✕</button></div>
                            <div className="modal-body">
                                <div className="form-group"><label className="form-label">الاسم</label><input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                                <div className="form-row">
                                    <div className="form-group"><label className="form-label">اسم المستخدم</label><input className="form-input" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} /></div>
                                    <div className="form-group"><label className="form-label">كلمة المرور{editing ? ' (فارغ = لا تغيير)' : ''}</label><input className="form-input" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></div>
                                </div>
                                <div className="form-group"><label className="form-label">الدور</label><select className="form-select" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}><option value="admin">مدير النظام</option><option value="executive">مدير تنفيذي</option></select></div>
                            </div>
                            <div className="modal-footer"><button className="btn btn-primary" onClick={handleSave}>حفظ</button><button className="btn btn-secondary" onClick={() => setShowModal(false)}>إلغاء</button></div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
