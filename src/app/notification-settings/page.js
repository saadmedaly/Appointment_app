"use client";
import Link from "next/link";
import { useState } from "react";

export default function NotificationSettings() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="app-layout">
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo"><h2>بوابة الرعاية عن بعد</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/" className="nav-item"><span className="material-symbols-outlined">dashboard</span>لوحة التحكم</Link>
                    <Link href="/appointments" className="nav-item"><span className="material-symbols-outlined">calendar_today</span>المواعيد</Link>
                    <Link href="/messages" className="nav-item"><span className="material-symbols-outlined">chat</span>الرسائل</Link>
                    <Link href="/medical-records" className="nav-item"><span className="material-symbols-outlined">description</span>السجلات</Link>
                    <Link href="/notification-settings" className="nav-item active"><span className="material-symbols-outlined">settings</span>الإعدادات</Link>
                </nav>
            </aside>
            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
                            <span className="material-symbols-outlined">menu</span>
                        </button>
                        <h1>إعدادات التنبيهات</h1>
                    </div>
                </div>
                <div className="page-container">
                    <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>اختر كيف ومتى تود استلام التنبيهات المتعلقة برعايتك الصحية.</p>

                    {/* Settings Tabs */}
                    <div className="tabs" style={{ marginBottom: 32 }}>
                        <div className="tab active">التنبيهات</div>
                        <div className="tab">الملف الشخصي</div>
                        <div className="tab">الأمان</div>
                        <div className="tab">الفواتير</div>
                    </div>

                    <div style={{ maxWidth: 700 }}>
                        {/* Notification Types */}
                        <div className="card" style={{ marginBottom: 24 }}>
                            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>أنواع التنبيهات</h3>
                            {[
                                { title: 'تذكير المواعيد', desc: 'تذكير بالمواعيد القادمة والاستشارات', active: true },
                                { title: 'الرسائل الجديدة', desc: 'إشعارات عند استلام رسائل من الأطباء', active: true },
                                { title: 'نتائج التحاليل', desc: 'إشعارات عند توفر نتائج جديدة', active: true },
                                { title: 'العروض والتحديثات', desc: 'أخبار وعروض المنصة الطبية', active: false },
                                { title: 'تذكير الأدوية', desc: 'تنبيهات لمواعيد تناول الأدوية', active: true },
                            ].map((item, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 0', borderBottom: i < 4 ? '1px solid var(--border-light)' : 'none' }}>
                                    <div>
                                        <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{item.title}</h4>
                                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.desc}</p>
                                    </div>
                                    <div className={`toggle ${item.active ? 'active' : ''}`}></div>
                                </div>
                            ))}
                        </div>

                        {/* Channel Preferences */}
                        <div className="card" style={{ marginBottom: 24 }}>
                            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>تفضيلات القنوات</h3>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>النوع</th>
                                        <th style={{ textAlign: 'center' }}>البريد</th>
                                        <th style={{ textAlign: 'center' }}>SMS</th>
                                        <th style={{ textAlign: 'center' }}>إشعار فوري</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {['المواعيد', 'الرسائل', 'النتائج', 'الأمان'].map((type, i) => (
                                        <tr key={i}>
                                            <td style={{ fontWeight: 600, fontSize: 13 }}>{type}</td>
                                            <td style={{ textAlign: 'center' }}><input type="checkbox" defaultChecked /></td>
                                            <td style={{ textAlign: 'center' }}><input type="checkbox" defaultChecked={i < 2} /></td>
                                            <td style={{ textAlign: 'center' }}><input type="checkbox" defaultChecked /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Do Not Disturb */}
                        <div className="card" style={{ marginBottom: 24 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                                <div>
                                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>جدولة وضع &quot;عدم الإزعاج&quot;</h3>
                                    <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>كتم كافة التنبيهات خلال أوقات محددة</p>
                                </div>
                                <div className="toggle active"></div>
                            </div>
                            <div className="grid-2">
                                <div className="form-group">
                                    <label className="form-label">من</label>
                                    <input type="time" className="form-input" defaultValue="22:00" />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">إلى</label>
                                    <input type="time" className="form-input" defaultValue="07:00" />
                                </div>
                            </div>
                            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>سيتم تفعيل هذا الجدول يومياً. يمكنك دائماً استقبال المكالمات العاجلة.</p>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                            <button className="btn btn-secondary">إلغاء</button>
                            <button className="btn btn-primary">حفظ الإعدادات</button>
                        </div>
                    </div>

                    <div className="footer">
                        <p>© 2024 بوابة الرعاية عن بعد. جميع الحقوق محفوظة.</p>
                        <div className="footer-links"><a href="#">سياسة الخصوصية</a><a href="#">شروط الخدمة</a><a href="#">الدعم الفني</a></div>
                    </div>
                </div>
            </main>
        </div>
    );
}
