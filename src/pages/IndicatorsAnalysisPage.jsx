import { useState, useEffect, useMemo } from 'react';
import Header from '../components/Header';
import { calculateAllAxesScores, calculateDetailedIndicators } from '../utils/calculator';
import { getAvailablePeriods, getArabicMonth, AXES } from '../utils/storage';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#2E7D32', '#1565C0', '#E65100', '#6A1B9A', '#00838F', '#AD1457', '#4E342E', '#FF6F00'];

export default function IndicatorsAnalysisPage() {
    const [period, setPeriod] = useState('');
    const [axisFilter, setAxisFilter] = useState('all');
    const periods = getAvailablePeriods();
    useEffect(() => { if (periods.length > 0 && !period) setPeriod(periods[0]); }, [periods]);

    const axes = useMemo(() => period ? calculateAllAxesScores(period) : {}, [period]);
    const detailed = useMemo(() => period ? calculateDetailedIndicators(period) : [], [period]);

    const filtered = axisFilter === 'all' ? detailed : detailed.filter(i => i.axis === axisFilter);

    const barData = Object.entries(axes).map(([k, a]) => ({ name: a.name.substring(0, 15), score: a.score || 0, fill: a.color }));
    const radarData = Object.entries(axes).map(([k, a]) => ({ subject: a.name.substring(0, 12), score: a.score || 0 }));
    const pieData = [
        { name: 'مستقر', value: detailed.filter(i => i.status.level === 'stable').length, color: '#2E7D32' },
        { name: 'مراقبة', value: detailed.filter(i => i.status.level === 'warning').length, color: '#F57F17' },
        { name: 'حرج', value: detailed.filter(i => i.status.level === 'critical').length, color: '#C62828' },
        { name: 'فارغ', value: detailed.filter(i => i.status.level === 'neutral').length, color: '#9E9E9E' },
    ].filter(d => d.value > 0);

    if (!period) return null;

    return (
        <>
            <Header title="تحليل المؤشرات" subtitle="تحليل تفصيلي للمؤشرات التشغيلية" />
            <div className="page-content">
                <div className="page-header">
                    <div><h2 className="page-title">تحليل المؤشرات</h2><p className="page-subtitle">{getArabicMonth(period)}</p></div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <select className="form-select" value={axisFilter} onChange={e => setAxisFilter(e.target.value)} style={{ width: '200px' }}>
                            <option value="all">جميع المحاور</option>
                            {Object.entries(AXES).map(([k, a]) => <option key={k} value={k}>{a.icon} {a.name}</option>)}
                        </select>
                        <select className="form-select" value={period} onChange={e => setPeriod(e.target.value)} style={{ width: '200px' }}>
                            {periods.map(p => <option key={p} value={p}>{getArabicMonth(p)}</option>)}
                        </select>
                    </div>
                </div>

                <div className="dashboard-grid dashboard-grid-3" style={{ marginBottom: '24px' }}>
                    <div className="card"><div className="card-header"><span className="card-title">مقارنة المحاور</span></div><div className="card-body" style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%"><BarChart data={barData} layout="vertical"><CartesianGrid strokeDasharray="3 3" /><XAxis type="number" domain={[0, 100]} /><YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="score" name="الدرجة" radius={[0, 6, 6, 0]}>{barData.map((e, i) => <Cell key={i} fill={e.fill} />)}</Bar></BarChart></ResponsiveContainer>
                    </div></div>
                    <div className="card"><div className="card-header"><span className="card-title">الرادار</span></div><div className="card-body" style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%"><RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}><PolarGrid /><PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }} /><PolarRadiusAxis domain={[0, 100]} /><Radar dataKey="score" stroke="#2E7D32" fill="#2E7D32" fillOpacity={0.3} /></RadarChart></ResponsiveContainer>
                    </div></div>
                    <div className="card"><div className="card-header"><span className="card-title">توزيع الحالات</span></div><div className="card-body" style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" label={({ name, value }) => `${name} (${value})`}>{pieData.map((e, i) => <Cell key={i} fill={e.color} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>
                    </div></div>
                </div>

                <div className="card"><div className="card-header"><span className="card-title">المؤشرات ({filtered.length})</span></div>
                    <div className="table-container" style={{ maxHeight: '500px', overflowY: 'auto', border: 'none' }}>
                        <table className="table"><thead><tr><th>#</th><th>المؤشر</th><th>المحور</th><th>المستهدف</th><th>الفعلي</th><th>الدرجة</th><th>الحالة</th></tr></thead>
                            <tbody>{filtered.map((i, idx) => (
                                <tr key={i.id}><td style={{ fontSize: '12px' }}>{idx + 1}</td><td style={{ fontWeight: '500', fontSize: '13px' }}>{i.name}</td><td><span className="badge badge-gray" style={{ fontSize: '10px' }}>{i.axisName}</span></td><td>{i.direction} {i.target} {i.unit}</td><td style={{ fontWeight: '600' }}>{i.currentValue ?? '—'}</td><td style={{ fontWeight: '700', color: i.status.color }}>{i.score ?? '—'}</td><td><span className={`badge badge-${i.status.level === 'stable' ? 'success' : i.status.level === 'warning' ? 'warning' : i.status.level === 'critical' ? 'danger' : 'gray'}`}>{i.status.label}</span></td></tr>
                            ))}</tbody></table>
                    </div>
                </div>
            </div>
        </>
    );
}
