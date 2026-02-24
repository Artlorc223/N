import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Lock, User } from 'lucide-react';

export default function LoginPage() {
    const { login } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true); setError('');
        setTimeout(() => {
            const result = login(username, password);
            if (!result.success) setError(result.error);
            setLoading(false);
        }, 500);
    };

    return (
        <div className="login-page">
            <div className="login-container">
                <div className="login-card">
                    <div className="login-logo">
                        <div className="login-logo-icon"><Lock size={44} color="white" /></div>
                        <h1>تجمع تبوك الصحي</h1>
                        <p>نظام الإنذار المبكر للنظام الصحي</p>
                    </div>
                    {error && <div className="login-error">{error}</div>}
                    <form className="login-form" onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">اسم المستخدم</label>
                            <input className="form-input" type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="أدخل اسم المستخدم" required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">كلمة المرور</label>
                            <input className="form-input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="أدخل كلمة المرور" required />
                        </div>
                        <button className="btn btn-primary login-btn" type="submit" disabled={loading}>{loading ? 'جارٍ التحقق...' : 'تسجيل الدخول'}</button>
                    </form>
                    <div className="login-footer"><p>نظام الإنذار المبكر — تجمع تبوك الصحي © 2025</p></div>
                </div>
            </div>
        </div>
    );
}
