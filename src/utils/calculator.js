import { getActiveIndicators, getDataEntries, AXES, getAvailablePeriods, getArabicMonth } from './storage';

export function calculateIndicatorScore(indicator, value) {
    if (value === null || value === undefined) return null;
    const { target, direction, critical, warning } = indicator;
    if (direction === '≥' || direction === '>') {
        if (value >= target) return 100;
        if (value <= critical) return Math.max(0, Math.round((value / (target || 1)) * 50));
        if (value <= warning) return Math.round(50 + ((value - critical) / ((warning - critical) || 1)) * 20);
        return Math.round(70 + ((value - warning) / ((target - warning) || 1)) * 30);
    }
    if (direction === '≤' || direction === '<') {
        if (value <= target) return 100;
        if (value >= critical) return Math.max(0, Math.round(50 - ((value - critical) / (critical || 1)) * 50));
        if (value >= warning) return Math.round(50 + ((critical - value) / ((critical - warning) || 1)) * 20);
        return Math.round(70 + ((warning - value) / ((warning - target) || 1)) * 30);
    }
    if (direction === '=') { return value === target ? 100 : Math.max(0, Math.round(100 - Math.abs(value - target) / (target || 1) * 100)); }
    return value >= target ? 100 : Math.max(0, Math.round((value / (target || 1)) * 100));
}

export function getIndicatorStatus(score) {
    if (score === null) return { level: 'neutral', label: 'لا توجد بيانات', color: '#9E9E9E', bg: '#F5F5F5' };
    if (score >= 80) return { level: 'stable', label: 'مستقر', color: '#2E7D32', bg: '#E8F5E9' };
    if (score >= 60) return { level: 'warning', label: 'تحت المراقبة', color: '#F57F17', bg: '#FFF8E1' };
    return { level: 'critical', label: 'يتطلب تدخل', color: '#C62828', bg: '#FFEBEE' };
}

export function calculateOverallScore(period) {
    const axes = calculateAllAxesScores(period);
    const scores = Object.values(axes).map(a => a.score).filter(s => s !== null);
    return scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
}

export function calculateAllAxesScores(period) {
    const indicators = getActiveIndicators();
    const entries = getDataEntries().filter(e => e.period === period);
    const result = {};
    for (const [key, axis] of Object.entries(AXES)) {
        const axisInds = indicators.filter(i => i.axis === key);
        const scores = axisInds.map(ind => { const entry = entries.find(e => e.indicatorId === ind.id); return calculateIndicatorScore(ind, entry?.value ?? null); }).filter(s => s !== null);
        result[key] = { ...axis, count: axisInds.length, score: scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null };
    }
    return result;
}

export function calculateDetailedIndicators(period) {
    const indicators = getActiveIndicators();
    const entries = getDataEntries().filter(e => e.period === period);
    return indicators.map(ind => {
        const entry = entries.find(e => e.indicatorId === ind.id);
        const value = entry ? entry.value : null;
        const score = calculateIndicatorScore(ind, value);
        return { ...ind, axisName: AXES[ind.axis]?.name || ind.axisName, currentValue: value, score, status: getIndicatorStatus(score) };
    });
}

export function calculateTrend(period) {
    const periods = getAvailablePeriods();
    const idx = periods.indexOf(period);
    if (idx < 0 || idx >= periods.length - 1) return { direction: 'stable', label: 'مستقر', icon: '➡️', change: 0 };
    const prev = calculateOverallScore(periods[idx + 1]);
    const curr = calculateOverallScore(period);
    const diff = curr - prev;
    if (diff > 2) return { direction: 'up', label: 'تحسن', icon: '📈', change: diff };
    if (diff < -2) return { direction: 'down', label: 'تراجع', icon: '📉', change: diff };
    return { direction: 'stable', label: 'مستقر', icon: '➡️', change: diff };
}

export function getSystemStatus(period) {
    const score = calculateOverallScore(period);
    if (score >= 80) return { level: 'stable', label: 'مستقر', color: '#2E7D32', bg: '#E8F5E9' };
    if (score >= 60) return { level: 'warning', label: 'تحت المراقبة', color: '#F57F17', bg: '#FFF8E1' };
    return { level: 'critical', label: 'يتطلب تدخل', color: '#C62828', bg: '#FFEBEE' };
}

export function getTimeSeriesData() {
    const periods = getAvailablePeriods().reverse();
    return periods.map(p => {
        const axes = calculateAllAxesScores(p);
        const row = { name: getArabicMonth(p), 'الإجمالي': calculateOverallScore(p) };
        for (const [, axis] of Object.entries(axes)) { row[axis.name] = axis.score; }
        return row;
    });
}
