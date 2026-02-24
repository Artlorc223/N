import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import IndicatorsPage from './pages/IndicatorsPage';
import IndicatorsAnalysisPage from './pages/IndicatorsAnalysisPage';
import DataPage from './pages/DataPage';
import ReportsPage from './pages/ReportsPage';
import GovernancePage from './pages/GovernancePage';
import UsersPage from './pages/UsersPage';
import AuditPage from './pages/AuditPage';
import SettingsPage from './pages/SettingsPage';

function ProtectedRoute({ children, adminOnly }) {
    const { user, isAdmin } = useAuth();
    if (!user) return <Navigate to="/login" />;
    if (adminOnly && !isAdmin()) return <Navigate to="/" />;
    return children;
}

export default function App() {
    const { user, loading } = useAuth();
    if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}><div>جارٍ التحميل...</div></div>;

    return (
        <div className={`app-layout ${!user ? '' : ''}`}>
            {user && <Sidebar />}
            <main className={user ? 'main-content' : ''}>
                <div className={user ? 'page-content' : ''}>
                    <Routes>
                        <Route path="/login" element={user ? <Navigate to="/" /> : <LoginPage />} />
                        <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                        <Route path="/indicators" element={<ProtectedRoute adminOnly><IndicatorsPage /></ProtectedRoute>} />
                        <Route path="/indicators-analysis" element={<ProtectedRoute><IndicatorsAnalysisPage /></ProtectedRoute>} />
                        <Route path="/data" element={<ProtectedRoute adminOnly><DataPage /></ProtectedRoute>} />
                        <Route path="/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
                        <Route path="/governance" element={<ProtectedRoute><GovernancePage /></ProtectedRoute>} />
                        <Route path="/users" element={<ProtectedRoute adminOnly><UsersPage /></ProtectedRoute>} />
                        <Route path="/audit" element={<ProtectedRoute adminOnly><AuditPage /></ProtectedRoute>} />
                        <Route path="/settings" element={<ProtectedRoute adminOnly><SettingsPage /></ProtectedRoute>} />
                        <Route path="/control" element={<ProtectedRoute adminOnly><DashboardPage /></ProtectedRoute>} />
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </div>
            </main>
        </div>
    );
}
