import { useState, useEffect, useMemo } from 'react';
import Header from '../components/Header';
import AxisIcon from '../components/AxisIcon';
import { calculateOverallScore, calculateAllAxesScores, calculateDetailedIndicators, getSystemStatus } from '../utils/calculator';
import { getAvailablePeriods, getArabicMonth, AXES } from '../utils/storage';
import { Printer, GitCompare } from 'lucide-react';

export default function ReportsPage() {
    const [period, setPeriod] = useState('');
    const [comparePeriod, setComparePeriod] = useState('');
    const [tab, setTab] = useState('executive');
    const periods = getAvailablePeriods();

    useEffect(() => { if (periods.length > 0 && !period) { setPeriod(periods[0]); if (periods.length > 1) setComparePeriod(periods[1]); } }, [periods]);

    const overall = useMemo(() => period ? calculateOverallScore(period) : 0, [period]);
    const axes = useMemo(() => period ? calculateAllAxesScores(period) : {}, [period]);
    const detailed = useMemo(() => period ? calculateDetailedIndicators(period) : [], [period]);
    const status = useMemo(() => period ? getSystemStatus(period) : { label: '—' }, [period]);
    const compScore = useMemo(() => comparePeriod ? calculateOverallScore(comparePeriod) : null, [comparePeriod]);
    const compAxes = useMemo(() => comparePeriod ? calculateAllAxesScores(comparePeriod) : {}, [comparePeriod]);

    const exportPDF = () => {
        const w = window.open('', '_blank');
        const stb = detailed.filter(i => i.status.level === 'stable').length;
        const wrn = detailed.filter(i => i.status.level === 'warning').length;
        const crt = detailed.filter(i => i.status.level === 'critical').length;
        const axR = Object.entries(axes).map(([k, a]) => `<tr><td style="font-weight:600">${a.name}</td><td>${a.count}</td><td style="color:${a.score >= 80 ? '#2E7D32' : a.score >= 60 ? '#F57F17' : '#C62828'};font-weight:700">${a.score ?? '—'}</td></tr>`).join('');
        const indR = detailed.map((i, idx) => `<tr><td>${idx + 1}</td><td>${i.name}</td><td>${i.axisName}</td><td>${i.direction} ${i.target} ${i.unit}</td><td>${i.currentValue ?? '—'}</td><td style="color:${i.status.color};font-weight:700">${i.score ?? '—'}</td><td>${i.status.label}</td></tr>`).join('');
        w.document.write(`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>تقرير ${getArabicMonth(period)}</title><style>@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap');*{margin:0;padding:0;box-sizing:border-box}body{font-family:'IBM Plex Sans Arabic',sans-serif;direction:rtl;color:#1a1a2e;line-height:1.6}.hdr{background:linear-gradient(135deg,#1a1a2e,#0f3460);color:#fff;padding:32px 40px;display:flex;justify-content:space-between;align-items:center}.hdr h1{font-size:22px}.hdr p{font-size:13px;opacity:.7}.cnt{padding:32px 40px}.sum{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:32px}.sc{padding:20px;border:1px solid #E0E0E0;border-radius:12px;text-align:center}.sc .v{font-size:32px;font-weight:800}.sc .l{font-size:12px;color:#78909C}table{width:100%;border-collapse:collapse;margin-bottom:24px;font-size:12px}th{background:#F8F9FA;padding:10px 12px;text-align:right;font-weight:600;border-bottom:2px solid #E0E0E0}td{padding:10px 12px;border-bottom:1px solid #E0E0E0}h2{font-size:18px;margin-bottom:16px}.ftr{text-align:center;padding:20px;border-top:2px solid #1a1a2e;font-size:11px;color:#78909C;margin-top:32px}@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body><div class="hdr"><div><h1>تجمع تبوك الصحي</h1><p>تقرير نظام الإنذار المبكر — ${getArabicMonth(period)}</p></div><div style="text-align:left"><p style="font-size:11px;opacity:0.6">سري — للاستخدام الداخلي فقط</p></div></div><div class="cnt"><div class="sum"><div class="sc"><div class="v" style="color:${status.color}">${overall}</div><div class="l">الدرجة الإجمالية</div></div><div class="sc"><div class="v" style="color:#2E7D32">${stb}</div><div class="l">مستقر</div></div><div class="sc"><div class="v" style="color:#F57F17">${wrn}</div><div class="l">مراقبة</div></div><div class="sc"><div class="v" style="color:#C62828">${crt}</div><div class="l">حرج</div></div></div><h2>المحاور</h2><table><thead><tr><th>المحور</th><th>عدد المؤشرات</th><th>الدرجة</th></tr></thead><tbody>${axR}</tbody></table><h2>المؤشرات التفصيلية (${detailed.length})</h2><table><thead><tr><th>#</th><th>المؤشر</th><th>المحور</th><th>المستهدف</th><th>الفعلي</th><th>الدرجة</th><th>الحالة</th></tr></thead><tbody>${indR}</tbody></table></div><div class="ftr"><p>تقرير سري — تجمع تبوك الصحي — نظام الإنذار المبكر — ${new Date().toLocaleDateString('ar-SA')}</p></div></body></html>`);
        w.document.close(); setTimeout(() => w.print(), 500);
    };

    return (
        <>
            <Header title="التقارير" subtitle="إعداد وتصدير التقارير" />
            <div className="page-content">
                <div className="page-header"><div><h2 className="page-title">التقارير</h2></div>
                    <div style={{ display: 'flex', gap: '8px' }}><button className="btn btn-primary btn-sm" onClick={exportPDF}><Printer size={16} /> تصدير تقرير PDF</button></div>
                </div>
                <div className="tabs">
                    <button className={`tab ${tab === 'executive' ? 'active' : ''}`} onClick={() => setTab('executive')}>الملخص التنفيذي</button>
                    <button className={`tab ${tab === 'compare' ? 'active' : ''}`} onClick={() => setTab('compare')}>مقارنة فترتين</button>
                    <button className={`tab ${tab === 'detailed' ? 'active' : ''}`} onClick={() => setTab('detailed')}>التقرير التفصيلي</button>
                </div>

                {tab === 'executive' && (
                    <div>
                        <select className="form-select" value={period} onChange={e => setPeriod(e.target.value)} style={{ width: '200px', marginBottom: '20px' }}>{periods.map(p => <option key={p} value={p}>{getArabicMonth(p)}</option>)}</select>
                        <div className="card" style={{ marginBottom: '24px' }}><div className="card-header"><span className="card-title">ملخص الأداء — {getArabicMonth(period)}</span></div><div className="card-body">
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                                <div style={{ textAlign: 'center', padding: '16px', background: 'var(--gray-50)', borderRadius: '12px' }}><div style={{ fontSize: '36px', fontWeight: '800', color: status.color }}>{overall}</div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>الدرجة</div></div>
                                <div style={{ textAlign: 'center', padding: '16px', background: 'var(--gray-50)', borderRadius: '12px' }}><div style={{ fontSize: '36px', fontWeight: '800', color: 'var(--success)' }}>{detailed.filter(i => i.status.level === 'stable').length}</div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>مستقر</div></div>
                                <div style={{ textAlign: 'center', padding: '16px', background: 'var(--gray-50)', borderRadius: '12px' }}><div style={{ fontSize: '36px', fontWeight: '800', color: 'var(--warning)' }}>{detailed.filter(i => i.status.level === 'warning').length}</div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>مراقبة</div></div>
                                <div style={{ textAlign: 'center', padding: '16px', background: 'var(--gray-50)', borderRadius: '12px' }}><div style={{ fontSize: '36px', fontWeight: '800', color: 'var(--danger)' }}>{detailed.filter(i => i.status.level === 'critical').length}</div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>حرج</div></div>
                            </div>
                            <div className="table-container"><table className="table"><thead><tr><th>المحور</th><th>العدد</th><th>الدرجة</th><th>الحالة</th></tr></thead><tbody>
                                {Object.entries(axes).map(([k, a]) => (<tr key={k}><td style={{ fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}><AxisIcon name={a.icon} size={16} color={a.color} /> {a.name}</td><td>{a.count}</td><td style={{ fontWeight: '700', color: a.score >= 80 ? 'var(--success)' : a.score >= 60 ? 'var(--warning)' : 'var(--danger)' }}>{a.score ?? '—'}</td><td><span className={`badge badge-${a.score >= 80 ? 'success' : a.score >= 60 ? 'warning' : a.score !== null ? 'danger' : 'gray'}`}>{a.score >= 80 ? 'مستقر' : a.score >= 60 ? 'مراقبة' : a.score !== null ? 'حرج' : '—'}</span></td></tr>))}
                            </tbody></table></div>
                        </div></div>
                    </div>
                )}

                {tab === 'compare' && (
                    <div>
                        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', alignItems: 'center' }}>
                            <select className="form-select" value={period} onChange={e => setPeriod(e.target.value)} style={{ width: '200px' }}>{periods.map(p => <option key={p} value={p}>{getArabicMonth(p)}</option>)}</select>
                            <GitCompare size={20} color="var(--text-muted)" />
                            <select className="form-select" value={comparePeriod} onChange={e => setComparePeriod(e.target.value)} style={{ width: '200px' }}>{periods.filter(p => p !== period).map(p => <option key={p} value={p}>{getArabicMonth(p)}</option>)}</select>
                        </div>
                        {comparePeriod && <div className="card"><div className="card-header"><span className="card-title">مقارنة: {getArabicMonth(period)} مقابل {getArabicMonth(comparePeriod)}</span></div><div className="card-body">
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '24px', marginBottom: '24px', alignItems: 'center' }}>
                                <div style={{ textAlign: 'center', padding: '24px', background: 'var(--gray-50)', borderRadius: '12px' }}><div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>{getArabicMonth(period)}</div><div style={{ fontSize: '42px', fontWeight: '800', color: status.color }}>{overall}</div></div>
                                <div style={{ textAlign: 'center' }}><div style={{ fontSize: '24px', fontWeight: '800', color: overall > compScore ? 'var(--success)' : overall < compScore ? 'var(--danger)' : 'var(--text-muted)' }}>{overall - compScore > 0 ? '+' : ''}{overall - compScore}</div><div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>الفرق</div></div>
                                <div style={{ textAlign: 'center', padding: '24px', background: 'var(--gray-50)', borderRadius: '12px' }}><div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>{getArabicMonth(comparePeriod)}</div><div style={{ fontSize: '42px', fontWeight: '800' }}>{compScore}</div></div>
                            </div>
                            <div className="table-container"><table className="table"><thead><tr><th>المحور</th><th>{getArabicMonth(period)}</th><th>{getArabicMonth(comparePeriod)}</th><th>الفرق</th></tr></thead><tbody>
                                {Object.entries(axes).map(([k, a]) => { const c = compAxes[k]; const d = (a.score || 0) - (c?.score || 0); return (<tr key={k}><td style={{ fontWeight: '600' }}>{a.name}</td><td style={{ fontWeight: '700', color: a.score >= 80 ? 'var(--success)' : 'var(--danger)' }}>{a.score ?? '—'}</td><td>{c?.score ?? '—'}</td><td style={{ fontWeight: '700', color: d > 0 ? 'var(--success)' : d < 0 ? 'var(--danger)' : 'var(--text-muted)' }}>{d > 0 ? '+' : ''}{d}</td></tr>); })}
                            </tbody></table></div>
                        </div></div>}
                    </div>
                )}

                {tab === 'detailed' && (
                    <div>
                        <select className="form-select" value={period} onChange={e => setPeriod(e.target.value)} style={{ width: '200px', marginBottom: '20px' }}>{periods.map(p => <option key={p} value={p}>{getArabicMonth(p)}</option>)}</select>
                        <div className="card"><div className="card-header"><span className="card-title">جميع المؤشرات — {getArabicMonth(period)} ({detailed.length})</span></div>
                            <div className="table-container" style={{ maxHeight: '600px', overflowY: 'auto', border: 'none' }}><table className="table"><thead><tr><th>#</th><th>المؤشر</th><th>المحور</th><th>المستهدف</th><th>الفعلي</th><th>الدرجة</th><th>الحالة</th></tr></thead><tbody>
                                {detailed.map((i, idx) => (<tr key={i.id}><td style={{ fontSize: '12px' }}>{idx + 1}</td><td style={{ fontWeight: '500', fontSize: '13px' }}>{i.name}</td><td><span className="badge badge-gray" style={{ fontSize: '10px' }}>{i.axisName}</span></td><td>{i.direction} {i.target} {i.unit}</td><td style={{ fontWeight: '600' }}>{i.currentValue ?? '—'}</td><td style={{ fontWeight: '700', color: i.status.color }}>{i.score ?? '—'}</td><td><span className={`badge badge-${i.status.level === 'stable' ? 'success' : i.status.level === 'warning' ? 'warning' : i.status.level === 'critical' ? 'danger' : 'gray'}`}>{i.status.label}</span></td></tr>))}
                            </tbody></table></div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
