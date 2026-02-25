import { useState, useEffect, useMemo } from 'react';
import Header from '../components/Header';
import AxisIcon from '../components/AxisIcon';
import { calculateOverallScore, calculateAllAxesScores, calculateDetailedIndicators, calculateTrend, getSystemStatus, getTimeSeriesData } from '../utils/calculator';
import { getAvailablePeriods, getArabicMonth, AXES } from '../utils/storage';
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { AlertTriangle, TrendingUp, TrendingDown, Calendar, Minus } from 'lucide-react';

const CT = ({ active, payload, label }) => {
    if (!active || !payload) return null;
    return (<div className="custom-tooltip"><p className="custom-tooltip-label">{label}</p>{payload.map((i, idx) => (<div key={idx} className="custom-tooltip-item"><span className="custom-tooltip-dot" style={{ background: i.color }}></span><span>{i.name}: {i.value}</span></div>))}</div>);
};

function MiniSparkline({ data, color, height = 32 }) {
    if (!data || data.length < 2) return null;
    const max = Math.max(...data), min = Math.min(...data), range = max - min || 1, w = 80;
    const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${height - ((v - min) / range) * (height - 4) - 2}`).join(' ');
    return <svg width={w} height={height}><polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" /></svg>;
}

export default function DashboardPage() {
    const [period, setPeriod] = useState('');
    const periods = getAvailablePeriods();
    useEffect(() => { if (periods.length > 0 && !period) setPeriod(periods[0]); }, [periods]);

    const overall = useMemo(() => period ? calculateOverallScore(period) : 0, [period]);
    const axes = useMemo(() => period ? calculateAllAxesScores(period) : {}, [period]);
    const trend = useMemo(() => period ? calculateTrend(period) : { direction: 'stable', label: 'مستقر', change: 0 }, [period]);
    const status = useMemo(() => period ? getSystemStatus(period) : { level: 'stable', label: '—', color: '#9E9E9E', bg: '#F5F5F5' }, [period]);
    const detailed = useMemo(() => period ? calculateDetailedIndicators(period) : [], [period]);
    const tsData = useMemo(() => getTimeSeriesData(), [period]);

    if (!period) return null;

    const critical = detailed.filter(i => i.status.level === 'critical');
    const warning = detailed.filter(i => i.status.level === 'warning');
    const stable = detailed.filter(i => i.status.level === 'stable');
    const withData = detailed.filter(i => i.score !== null).length;
    const completion = withData > 0 ? Math.round((withData / detailed.length) * 100) : 0;
    const gaugeAngle = (overall / 100) * 180;

    const sparklines = {};
    Object.entries(AXES).forEach(([k, a]) => { sparklines[k] = tsData.map(d => d[a.name]).filter(v => v != null); });

    const qAvg = (ps) => ps.length > 0 ? Math.round(ps.reduce((s, p) => s + calculateOverallScore(p), 0) / ps.length) : null;
    const qData = [
        { name: 'الربع الأول', score: qAvg(periods.filter(p => ['2025-01', '2025-02', '2025-03'].includes(p))), fill: '#1565C0' },
        { name: 'الربع الثاني', score: qAvg(periods.filter(p => ['2025-04', '2025-05', '2025-06'].includes(p))), fill: '#2E7D32' },
        { name: 'الربع الثالث', score: qAvg(periods.filter(p => ['2025-07', '2025-08', '2025-09'].includes(p))), fill: '#E65100' },
    ].filter(d => d.score !== null);

    return (
        <>
            <Header title="اللوحة التنفيذية" subtitle="مؤشر الإنذار المبكر للنظام الصحي" />
            <div className="page-content">
                <div className="kpi-strip">
                    <div className="kpi-mini"><div className="kpi-mini-value" style={{ color: status.color }}>{overall}</div><div className="kpi-mini-label">الدرجة الإجمالية</div></div>
                    <div className="kpi-mini"><div className="kpi-mini-value" style={{ color: 'var(--danger)' }}>{critical.length}</div><div className="kpi-mini-label">مؤشرات حرجة</div></div>
                    <div className="kpi-mini"><div className="kpi-mini-value" style={{ color: 'var(--warning)' }}>{warning.length}</div><div className="kpi-mini-label">تحت المراقبة</div></div>
                    <div className="kpi-mini"><div className="kpi-mini-value" style={{ color: 'var(--success)' }}>{stable.length}</div><div className="kpi-mini-label">مؤشرات مستقرة</div></div>
                    <div className="kpi-mini"><div className="kpi-mini-value" style={{ color: 'var(--info)' }}>{completion}%</div><div className="kpi-mini-label">نسبة الإنجاز</div></div>
                </div>

                <div className="page-header" style={{ marginBottom: '20px' }}>
                    <div><h2 className="page-title">مؤشر الإنذار المبكر</h2><p className="page-subtitle">نظرة شاملة على حالة المنظومة الصحية — {getArabicMonth(period)}</p></div>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <Calendar size={18} color="var(--text-muted)" />
                        <select className="form-select" value={period} onChange={e => setPeriod(e.target.value)} style={{ width: '200px' }}>{periods.map(p => <option key={p} value={p}>{getArabicMonth(p)}</option>)}</select>
                    </div>
                </div>

                <div className="dashboard-grid dashboard-grid-2" style={{ marginBottom: '24px' }}>
                    <div className="card">
                        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px' }}>
                            <div style={{ position: 'relative', width: '220px', height: '130px' }}>
                                <svg width="220" height="130" viewBox="0 0 220 130"><path d="M 20 120 A 90 90 0 0 1 200 120" fill="none" stroke="var(--gray-200)" strokeWidth="16" strokeLinecap="round" /><path d="M 20 120 A 90 90 0 0 1 200 120" fill="none" stroke={status.color} strokeWidth="16" strokeLinecap="round" strokeDasharray={`${gaugeAngle * 2.82} 999`} style={{ transition: 'stroke-dasharray 1s ease' }} /></svg>
                                <div style={{ position: 'absolute', top: '40px', left: '50%', transform: 'translateX(-50%)', textAlign: 'center' }}><div style={{ fontSize: '42px', fontWeight: '800', color: status.color, lineHeight: 1 }}>{overall}</div><div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>من ١٠٠</div></div>
                            </div>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 16px', borderRadius: '20px', background: status.bg, marginTop: '12px' }}>
                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: status.color }}></span>
                                <span style={{ fontSize: '14px', fontWeight: '600', color: status.color }}>{status.label}</span>
                            </div>
                            <div style={{ marginTop: '12px', fontSize: '14px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                {trend.direction === 'up' && <TrendingUp size={16} color="var(--success)" />}
                                {trend.direction === 'down' && <TrendingDown size={16} color="var(--danger)" />}
                                {trend.direction === 'stable' && <Minus size={16} color="var(--text-muted)" />}
                                {trend.label} {trend.change !== 0 && `(${trend.change > 0 ? '+' : ''}${trend.change})`}
                            </div>
                        </div>
                    </div>
                    <div className="card">
                        <div className="card-header"><span className="card-title">المقارنة الربعية</span></div>
                        <div className="card-body" style={{ height: '230px' }}>
                            {qData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%"><BarChart data={qData} barSize={50}><CartesianGrid strokeDasharray="3 3" stroke="var(--gray-200)" /><XAxis dataKey="name" tick={{ fontSize: 12 }} /><YAxis domain={[0, 100]} tick={{ fontSize: 11 }} /><Tooltip content={<CT />} /><Bar dataKey="score" name="الدرجة" radius={[6, 6, 0, 0]}>{qData.map((e, i) => <Cell key={i} fill={e.fill} />)}</Bar></BarChart></ResponsiveContainer>
                            ) : <div style={{ textAlign: 'center', color: 'var(--text-muted)', paddingTop: '60px' }}>لا توجد بيانات كافية</div>}
                        </div>
                    </div>
                </div>

                {(critical.length > 0 || warning.length > 0) && (
                    <div className="card" style={{ marginBottom: '24px' }}>
                        <div className="card-header"><span className="card-title"><AlertTriangle size={18} style={{ marginLeft: '8px', color: 'var(--danger)' }} />التنبيهات ({critical.length + warning.length})</span></div>
                        <div className="card-body" style={{ maxHeight: '180px', overflowY: 'auto' }}>
                            {critical.slice(0, 5).map(i => <div key={i.id} style={{ marginBottom: '8px', padding: '10px 14px', background: 'var(--danger-light)', border: '1px solid var(--danger-border)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}><AlertTriangle size={14} color="var(--danger)" /><span><strong>{i.name.substring(0, 80)}</strong> — {i.currentValue} {i.unit} (الدرجة: {i.score})</span></div>)}
                            {warning.slice(0, 3).map(i => <div key={i.id} style={{ marginBottom: '8px', padding: '10px 14px', background: 'var(--warning-light)', border: '1px solid var(--warning-border)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}><AlertTriangle size={14} color="var(--warning)" /><span><strong>{i.name.substring(0, 80)}</strong></span></div>)}
                        </div>
                    </div>
                )}

                <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>أداء المحاور</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '28px' }} className="dashboard-grid-4">
                    {Object.entries(axes).map(([k, a]) => {
                        const s = a.score || 0, c = s >= 80 ? 'var(--success)' : s >= 60 ? 'var(--warning)' : 'var(--danger)';
                        return (
                            <div key={k} className="card axis-card" style={{ overflow: 'hidden' }}>
                                <div style={{ height: '4px', background: a.color }}></div>
                                <div className="card-body" style={{ padding: '20px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                                        <div>
                                            <div className="axis-icon-wrap" style={{ background: `${a.color}15`, marginBottom: '8px' }}><AxisIcon name={a.icon} size={20} color={a.color} /></div>
                                            <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>{a.name}</div>
                                        </div>
                                        {sparklines[k]?.length >= 2 && <MiniSparkline data={sparklines[k]} color={a.color} height={28} />}
                                    </div>
                                    <div style={{ fontSize: '32px', fontWeight: '800', color: c, marginBottom: '8px' }}>{a.score ?? '—'}</div>
                                    <div className="progress-bar" style={{ marginBottom: '8px' }}><div className="progress-bar-fill" style={{ width: `${Math.min(s, 100)}%`, background: c }}></div></div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{a.count} مؤشر</span>
                                        <span className={`badge badge-${s >= 80 ? 'success' : s >= 60 ? 'warning' : a.score !== null ? 'danger' : 'gray'}`} style={{ fontSize: '10px', padding: '2px 8px' }}>{s >= 80 ? 'مستقر' : s >= 60 ? 'مراقبة' : a.score !== null ? 'حرج' : '—'}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {tsData.length > 1 && (
                    <div className="dashboard-grid dashboard-grid-2" style={{ marginBottom: '28px' }}>
                        <div className="card"><div className="card-header"><span className="card-title">اتجاه المؤشر الإجمالي</span></div><div className="card-body" style={{ height: '280px' }}>
                            <ResponsiveContainer width="100%" height="100%"><AreaChart data={tsData}><defs><linearGradient id="cS" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#2E7D32" stopOpacity={0.3} /><stop offset="95%" stopColor="#2E7D32" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="var(--gray-200)" /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis domain={[0, 100]} tick={{ fontSize: 11 }} /><Tooltip content={<CT />} /><Area type="monotone" dataKey="الإجمالي" stroke="#2E7D32" fill="url(#cS)" strokeWidth={2} /></AreaChart></ResponsiveContainer>
                        </div></div>
                        <div className="card"><div className="card-header"><span className="card-title">مقارنة المحاور</span></div><div className="card-body" style={{ height: '280px' }}>
                            <ResponsiveContainer width="100%" height="100%"><LineChart data={tsData}><CartesianGrid strokeDasharray="3 3" stroke="var(--gray-200)" /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis domain={[0, 100]} tick={{ fontSize: 11 }} /><Tooltip content={<CT />} />{Object.values(AXES).map(a => <Line key={a.id} type="monotone" dataKey={a.name} stroke={a.color} strokeWidth={2} dot={{ r: 3 }} connectNulls />)}</LineChart></ResponsiveContainer>
                        </div></div>
                    </div>
                )}

                <div className="card" style={{ marginBottom: '28px' }}>
                    <div className="card-header"><span className="card-title">خريطة حرارية للمؤشرات ({detailed.length})</span></div>
                    <div className="card-body">
                        <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', fontSize: '12px', color: 'var(--text-muted)' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#2E7D32' }}></span> مستقر</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#F57F17' }}></span> مراقبة</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#C62828' }}></span> حرج</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#9E9E9E' }}></span> بدون بيانات</span>
                        </div>
                        <div className="heatmap-grid">{detailed.map(i => {
                            const bg = i.score === null ? '#9E9E9E' : i.score >= 80 ? '#2E7D32' : i.score >= 60 ? '#F57F17' : '#C62828';
                            return <div key={i.id} className="heatmap-cell" style={{ background: bg }} title={`${i.name}\n${i.score ?? '—'}`}>{i.score !== null ? i.score : ''}</div>;
                        })}</div>
                    </div>
                </div>

                <div className="card"><div className="card-header"><span className="card-title">تفاصيل المؤشرات ({detailed.length})</span></div>
                    <div className="table-container" style={{ maxHeight: '400px', overflowY: 'auto', border: 'none' }}>
                        <table className="table"><thead><tr><th>#</th><th>المؤشر</th><th>المحور</th><th>المستهدف</th><th>الفعلي</th><th>الدرجة</th><th>الحالة</th></tr></thead>
                            <tbody>{detailed.map((i, idx) => (
                                <tr key={i.id}><td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{idx + 1}</td><td style={{ fontWeight: '500', fontSize: '13px', maxWidth: '280px' }}>{i.name}</td><td><span className="badge badge-gray" style={{ fontSize: '10px' }}>{i.axisName}</span></td><td style={{ fontSize: '13px' }}>{i.direction} {i.target} {i.unit}</td><td style={{ fontSize: '13px', fontWeight: '600' }}>{i.currentValue ?? '—'}</td><td style={{ fontWeight: '700', color: i.status.color }}>{i.score ?? '—'}</td><td><span className={`badge badge-${i.status.level === 'stable' ? 'success' : i.status.level === 'warning' ? 'warning' : i.status.level === 'critical' ? 'danger' : 'gray'}`} style={{ fontSize: '10px', padding: '2px 8px' }}>{i.status.label}</span></td></tr>
                            ))}</tbody></table>
                    </div>
                </div>
            </div>
        </>
    );
}
