import { useState } from 'react';
import Header from '../components/Header';
import { getAuditLog, formatDate } from '../utils/storage';

export default function AuditPage() {
    const log = getAuditLog();
    return (
        <>
            <Header title="سجل التدقيق" subtitle="سجل العمليات والأحداث" />
            <div className="page-content">
                <h2 className="page-title" style={{ marginBottom: '24px' }}>سجل التدقيق ({log.length})</h2>
                <div className="card"><div className="table-container" style={{ maxHeight: '600px', overflowY: 'auto', border: 'none' }}>
                    <table className="table"><thead><tr><th>#</th><th>العملية</th><th>التفاصيل</th><th>المستخدم</th><th>التاريخ</th></tr></thead>
                        <tbody>{log.map((e, i) => (
                            <tr key={e.id}><td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{i + 1}</td><td><span className="badge badge-info">{e.action}</span></td><td style={{ fontSize: '13px', maxWidth: '400px' }}>{e.details}</td><td style={{ fontWeight: '500' }}>{e.user}</td><td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{formatDate(e.timestamp)}</td></tr>
                        ))}</tbody></table>
                </div></div>
            </div>
        </>
    );
}
