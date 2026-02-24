import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, BarChart3, FileText, BookOpen, Settings, Users, Database, Shield, Activity, LogOut, ClipboardList } from 'lucide-react';

export default function Sidebar() {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();
    const handleLogout = () => { logout(); navigate('/login'); };

    const links = [
        { to: '/', icon: <LayoutDashboard size={20} />, label: 'اللوحة التنفيذية' },
        { to: '/indicators-analysis', icon: <BarChart3 size={20} />, label: 'تحليل المؤشرات' },
        { to: '/reports', icon: <FileText size={20} />, label: 'التقارير' },
        { to: '/governance', icon: <BookOpen size={20} />, label: 'الحوكمة والشفافية' },
    ];

    const adminLinks = [
        { to: '/control', icon: <Settings size={20} />, label: 'لوحة التحكم' },
        { to: '/users', icon: <Users size={20} />, label: 'المستخدمون' },
        { to: '/indicators', icon: <Activity size={20} />, label: 'المؤشرات' },
        { to: '/data', icon: <Database size={20} />, label: 'البيانات' },
        { to: '/audit', icon: <Shield size={20} />, label: 'سجل التدقيق' },
        { to: '/settings', icon: <ClipboardList size={20} />, label: 'الإعدادات' },
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <div className="sidebar-logo-icon"><Activity size={28} color="white" /></div>
                <div className="sidebar-logo-text"><span className="sidebar-logo-title">تجمع تبوك الصحي</span><span className="sidebar-logo-subtitle">نظام الإنذار المبكر</span></div>
            </div>
            <nav className="sidebar-nav">
                <div className="sidebar-section-title">الرئيسية</div>
                {links.map(l => <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>{l.icon}{l.label}</NavLink>)}
                {isAdmin() && <>
                    <div className="sidebar-section-title">الإدارة</div>
                    {adminLinks.map(l => <NavLink key={l.to} to={l.to} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>{l.icon}{l.label}</NavLink>)}
                </>}
            </nav>
            <div className="sidebar-user">
                <div className="sidebar-user-avatar">{user?.name?.charAt(0)}</div>
                <div className="sidebar-user-info"><div className="sidebar-user-name">{user?.name}</div><div className="sidebar-user-role">{user?.role === 'admin' ? 'مدير النظام' : 'مدير تنفيذي'}</div></div>
                <button className="sidebar-link" onClick={handleLogout} style={{ padding: '8px', width: 'auto' }}><LogOut size={18} /></button>
            </div>
        </aside>
    );
}
