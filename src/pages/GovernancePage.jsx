import Header from '../components/Header';
import AxisIcon from '../components/AxisIcon';
import { AXES, getIndicators } from '../utils/storage';

export default function GovernancePage() {
    const indicators = getIndicators();
    return (
        <>
            <Header title="الحوكمة والشفافية" subtitle="منهجية العمل والتوثيق" />
            <div className="page-content">
                <h2 className="page-title" style={{ marginBottom: '24px' }}>الحوكمة والشفافية</h2>
                <div className="governance-section"><h3>نظام الإنذار المبكر</h3><p>نظام رقمي لمتابعة أداء المؤشرات التشغيلية في تجمع تبوك الصحي. يهدف إلى رصد الانحرافات وتنبيه صناع القرار مبكراً لاتخاذ الإجراءات التصحيحية.</p></div>
                <div className="governance-section"><h3>المحاور التشغيلية ({Object.keys(AXES).length})</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginTop: '12px' }}>
                        {Object.entries(AXES).map(([k, a]) => {
                            const count = indicators.filter(i => i.axis === k).length;
                            return (<div key={k} className="card" style={{ overflow: 'hidden' }}><div style={{ height: '3px', background: a.color }}></div><div className="card-body" style={{ padding: '16px', textAlign: 'center' }}>
                                <div className="axis-icon-wrap" style={{ background: `${a.color}15`, margin: '0 auto 8px' }}><AxisIcon name={a.icon} size={22} color={a.color} /></div>
                                <div style={{ fontSize: '13px', fontWeight: '600' }}>{a.name}</div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{count} مؤشر</div></div></div>);
                        })}
                    </div>
                </div>
                <div className="governance-section"><h3>منهجية القياس</h3><ul>
                    <li><strong>الدرجة 80 فأعلى:</strong> مستقر — المؤشر ضمن النطاق المستهدف</li>
                    <li><strong>الدرجة 60-79:</strong> تحت المراقبة — يحتاج متابعة</li>
                    <li><strong>الدرجة أقل من 60:</strong> يتطلب تدخل — انحراف كبير عن المستهدف</li>
                </ul></div>
                <div className="governance-section"><h3>مصادر البيانات</h3><p>البيانات مستخرجة من الخطة التشغيلية المعتمدة (KFH Operational Plan 2025) وتشمل {indicators.length} مؤشراً تشغيلياً موزعة على {Object.keys(AXES).length} محاور.</p></div>
                <div className="governance-section"><h3>دورة التحديث</h3><ul><li>التحديث الشهري: إدخال البيانات الفعلية لكل مؤشر</li><li>المراجعة الربعية: تحليل شامل للأداء</li><li>التقييم السنوي: مراجعة المستهدفات والمحاور</li></ul></div>
            </div>
        </>
    );
}
