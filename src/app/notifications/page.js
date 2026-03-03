"use client";
import Link from "next/link";
import { useState } from "react";

export default function NotificationsPage() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    return (
        <div className="app-layout">
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo"><h2>منصة الرعاية الصحية</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/" className="nav-item"><span className="material-symbols-outlined">dashboard</span>لوحة القيادة</Link>
                    <a href="#" className="nav-item"><span className="material-symbols-outlined">group</span>المرضى</a>
                    <a href="#" className="nav-item"><span className="material-symbols-outlined">calendar_today</span>المواعيد</a>
                    <a href="#" className="nav-item"><span className="material-symbols-outlined">bar_chart</span>التقارير</a>
                    <Link href="/notifications" className="nav-item active"><span className="material-symbols-outlined">notifications</span>التنبيهات</Link>
                </nav>
            </aside>
            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
                            <span className="material-symbols-outlined">menu</span>
                        </button>
                        <h1>مركز التنبيهات</h1>
                    </div>
                    <div className="topbar-right">
                        <button className="btn btn-secondary btn-sm">تعيين الكل كمقروء</button>
                        <Link href="/notification-settings" className="btn btn-secondary btn-sm">
                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>settings</span>
                        </Link>
                    </div>
                </div>
                <div className="page-container">
                    <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>إدارة ومتابعة جميع التحديثات الطبية والإدارية الخاصة بك</p>

                    <div className="card">
                        {/* Today */}
                        <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', padding: '12px 0', borderBottom: '1px solid var(--border-light)' }}>اليوم</h4>

                        {[
                            { icon: 'event_available', color: 'var(--success)', bg: 'var(--success-light)', title: 'تأكيد موعد استشارة', text: 'تم تأكيد موعدك مع د. سارة أحمد في تخصص الباطنة اليوم الساعة 4:00 مساءً.', time: 'منذ ساعة', unread: true },
                            { icon: 'mail', color: 'var(--primary)', bg: 'var(--primary-light)', title: 'رسالة جديدة', text: 'لديك رسالة جديدة من قسم المختبر بخصوص نتائج التحاليل الأخيرة.', time: 'منذ 3 ساعات', unread: true },
                        ].map((notif, i) => (
                            <div key={i} className="notification-item" style={{ paddingRight: notif.unread ? 12 : 16, borderRight: notif.unread ? '3px solid var(--primary)' : 'none' }}>
                                <div className="notif-icon" style={{ background: notif.bg, color: notif.color }}>
                                    <span className="material-symbols-outlined">{notif.icon}</span>
                                </div>
                                <div className="notif-content">
                                    <h4>{notif.title}</h4>
                                    <p>{notif.text}</p>
                                </div>
                                <span className="notif-time">{notif.time}</span>
                            </div>
                        ))}

                        {/* Yesterday */}
                        <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', padding: '12px 0', borderBottom: '1px solid var(--border-light)', marginTop: 8 }}>أمس</h4>

                        <div className="notification-item">
                            <div className="notif-icon" style={{ background: 'var(--info-light)', color: 'var(--info)' }}>
                                <span className="material-symbols-outlined">description</span>
                            </div>
                            <div className="notif-content">
                                <h4>تقرير طبي جديد</h4>
                                <p>أصبح تقرير فحص الأشعة المقطعية متاحاً الآن في سجلاتك الطبية.</p>
                            </div>
                            <span className="notif-time">أمس 2:30 م</span>
                        </div>

                        {/* Earlier */}
                        <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', padding: '12px 0', borderBottom: '1px solid var(--border-light)', marginTop: 8 }}>سابقاً</h4>

                        {[
                            { icon: 'security', color: 'var(--warning)', bg: 'var(--warning-light)', title: 'تحديث أمني', text: 'تم تغيير كلمة المرور بنجاح. إذا لم تكن أنت من قام بذلك، يرجى التواصل مع الدعم.', time: 'قبل 3 أيام' },
                            { icon: 'medication', color: 'var(--danger)', bg: 'var(--danger-light)', title: 'تذكير بالوصفة الطبية', text: 'حان وقت تجديد وصفتك الطبية الخاصة بأدوية الضغط.', time: 'قبل 5 أيام' },
                        ].map((notif, i) => (
                            <div key={i} className="notification-item">
                                <div className="notif-icon" style={{ background: notif.bg, color: notif.color }}>
                                    <span className="material-symbols-outlined">{notif.icon}</span>
                                </div>
                                <div className="notif-content">
                                    <h4>{notif.title}</h4>
                                    <p>{notif.text}</p>
                                </div>
                                <span className="notif-time">{notif.time}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
}
