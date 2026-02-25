import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getIndicators, AXES } from '../utils/storage';
import AxisIcon from './AxisIcon';
import { Search, Sun, Moon, Maximize, X } from 'lucide-react';

export default function Header({ title, subtitle }) {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [showResults, setShowResults] = useState(false);
    const [isDark, setIsDark] = useState(() => document.documentElement.getAttribute('data-theme') === 'dark');
    const [isPresentation, setIsPresentation] = useState(false);
    const searchRef = useRef(null);
    const indicators = getIndicators();

    useEffect(() => {
        const h = (e) => { if (searchRef.current && !searchRef.current.contains(e.target)) setShowResults(false); };
        document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h);
    }, []);

    useEffect(() => { const s = localStorage.getItem('ews_theme'); if (s === 'dark') { setIsDark(true); document.documentElement.setAttribute('data-theme', 'dark'); } }, []);

    const toggleDark = () => { const n = !isDark; setIsDark(n); document.documentElement.setAttribute('data-theme', n ? 'dark' : 'light'); localStorage.setItem('ews_theme', n ? 'dark' : 'light'); };
    const togglePresentation = () => { const n = !isPresentation; setIsPresentation(n); document.body.classList.toggle('presentation-mode', n); };

    const filtered = searchTerm.length >= 2 ? indicators.filter(i => i.name.toLowerCase().includes(searchTerm.toLowerCase())).slice(0, 8) : [];
    const handleSelect = () => { setSearchTerm(''); setShowResults(false); navigate('/indicators-analysis'); };

    const dateStr = new Date().toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <>
            <header className="header">
                <div><h1 className="header-title">{title}</h1><span className="header-breadcrumb">{subtitle}</span></div>
                <div className="header-actions">
                    <div className="global-search" ref={searchRef}>
                        <Search size={16} />
                        <input placeholder="بحث في المؤشرات..." value={searchTerm} onChange={e => { setSearchTerm(e.target.value); setShowResults(true); }} onFocus={() => searchTerm.length >= 2 && setShowResults(true)} />
                        {showResults && filtered.length > 0 && (
                            <div className="global-search-results">
                                {filtered.map(ind => (
                                    <div key={ind.id} className="global-search-item" onClick={handleSelect}>
                                        <AxisIcon name={AXES[ind.axis]?.icon} size={18} color={AXES[ind.axis]?.color} />
                                        <div style={{ flex: 1 }}><div style={{ fontSize: '13px', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ind.name}</div>
                                            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{ind.axisName} — {ind.unit}</div></div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    <button className="theme-toggle" onClick={togglePresentation} title="وضع العرض التنفيذي"><Maximize size={16} /></button>
                    <button className="theme-toggle" onClick={toggleDark} title={isDark ? 'الوضع الفاتح' : 'الوضع الداكن'}>{isDark ? <Sun size={16} /> : <Moon size={16} />}</button>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{dateStr}</span>
                </div>
            </header>
            {isPresentation && <button className="presentation-exit-btn" onClick={togglePresentation}><X size={16} /> خروج من العرض</button>}
        </>
    );
}
