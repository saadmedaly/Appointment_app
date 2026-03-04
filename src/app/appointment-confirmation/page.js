"use client";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

function ConfirmationContent() {
    const searchParams = useSearchParams();
    const id = searchParams.get('id');
    const [appointment, setAppointment] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const handleVerificationAndFetch = async () => {
            let finalId = id;

            // If we have a Stripe session ID, verify it first
            const sessionId = searchParams.get('session_id');
            if (sessionId) {
                setLoading(true);
                try {
                    const res = await fetch(`/api/stripe/verify?session_id=${sessionId}`);
                    const data = await res.json();
                    if (data.success) {
                        finalId = data.appointmentId;
                    } else {
                        console.error("Verification failed:", data.error);
                    }
                } catch (err) {
                    console.error("Verification error:", err);
                }
            }

            if (!finalId) {
                setLoading(false);
                return;
            }

            const { data, error } = await supabase
                .from('appointments')
                .select(`
                    id, 
                    appointment_time, 
                    status,
                    doctors!doctor_id(full_name, specialty, avatar_url)
                `)
                .eq('id', finalId)
                .single();

            if (error) {
                console.error("Error fetching appointment:", error);
            }
            if (data) {
                setAppointment(data);
            }
            setLoading(false);
        };
        handleVerificationAndFetch();
    }, [id, searchParams]);

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>;
    if (!appointment) return <div style={{ padding: 40, textAlign: 'center' }}>لم يتم العثور على تفاصيل الحجز</div>;

    const date = new Date(appointment.appointment_time).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    const time = new Date(appointment.appointment_time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    return (
        <div className="confirmation-page">
            <div className="confirmation-icon">
                <span className="material-symbols-outlined" style={{ fontSize: 48, color: 'white' }}>check_circle</span>
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 12 }}>تم تأكيد الحجز بنجاح!</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, maxWidth: 500, marginBottom: 32, textAlign: 'center' }}>
                تم حجز موعدك وتأكيد عملية الدفع. يمكنك الآن رؤية تفاصيل الموعد في صفحة مواعيدي.
            </p>

            <div className="card" style={{ width: '100%', maxWidth: 560, textAlign: 'right', marginBottom: 24 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>تفاصيل الموعد</h3>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center', padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)', marginBottom: 20 }}>
                    <img src={appointment.doctors?.avatar_url || "/images/doctor-male-1.png"} style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover' }} alt="Doctor" />
                    <div>
                        <h4 style={{ fontSize: 15, fontWeight: 700 }}>{appointment.doctors?.full_name}</h4>
                        <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{appointment.doctors?.specialty}</p>
                    </div>
                </div>
                <div className="confirmation-details-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    {[
                        { icon: 'calendar_today', label: 'التاريخ', value: date },
                        { icon: 'schedule', label: 'الوقت', value: time },
                        { icon: 'videocam', label: 'نوع الاستشارة', value: 'عبر الفيديو' },
                        { icon: 'receipt', label: 'رقم الحجز', value: `#BK-${appointment.id.slice(0, 8).toUpperCase()}` },
                    ].map(item => (
                        <div key={item.label} style={{ padding: 12, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                                <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--primary)' }}>{item.icon}</span>
                                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.label}</span>
                            </div>
                            <p style={{ fontSize: 14, fontWeight: 600 }}>{item.value}</p>
                        </div>
                    ))}
                </div>

                <div style={{ marginTop: 20, padding: 16, background: 'var(--primary-light)', borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>link</span>
                    <div>
                        <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary)' }}>رابط الاستشارة</p>
                        <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>سيكون هذا الرابط متاحاً للانضمام قبل موعدك بـ 5 دقائق في صفحة مواعيدي.</p>
                    </div>
                </div>
            </div>

            <div className="confirmation-actions" style={{ display: 'flex', gap: 16 }}>
                <Link href="/" className="btn btn-primary">
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>home</span>
                    العودة للرئيسية
                </Link>
                <Link href="/appointments" className="btn btn-secondary">
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>calendar_today</span>
                    عرض المواعيد
                </Link>
            </div>

            <div className="grid-3" style={{ width: '100%', maxWidth: 560, marginTop: 32 }}>
                {[
                    {
                        icon: 'download',
                        title: 'تحميل الفاتورة',
                        desc: 'نسخة PDF للطباعة',
                        onClick: () => window.print()
                    },
                    {
                        icon: 'description',
                        title: 'السجل الطبي',
                        desc: 'تجهيز التقارير السابقة',
                        link: '/medical-records'
                    },
                    {
                        icon: 'support_agent',
                        title: 'الدعم الفني',
                        desc: 'تواصل معنا عبر واتساب',
                        onClick: () => window.open('https://wa.me/22212345678', '_blank')
                    },
                ].map(item => (
                    item.link ? (
                        <Link href={item.link} key={item.title} className="card" style={{ textAlign: 'center', cursor: 'pointer', display: 'block' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 28, color: 'var(--primary)', marginBottom: 8 }}>{item.icon}</span>
                            <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>{item.title}</h4>
                            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.desc}</p>
                        </Link>
                    ) : (
                        <div key={item.title} className="card" onClick={item.onClick} style={{ textAlign: 'center', cursor: 'pointer' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 28, color: 'var(--primary)', marginBottom: 8 }}>{item.icon}</span>
                            <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>{item.title}</h4>
                            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.desc}</p>
                        </div>
                    )
                ))}
            </div>
        </div>
    );
}

export default function AppointmentConfirmation() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="app-layout">
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo"><h2>تـلي هـيـلث</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/" className="nav-item"><span className="material-symbols-outlined">home</span>الرئيسية</Link>
                    <Link href="/doctors" className="nav-item"><span className="material-symbols-outlined">search</span>الأطباء</Link>
                    <Link href="/appointments" className="nav-item"><span className="material-symbols-outlined">calendar_today</span>مواعيدي</Link>
                    <Link href="/profile" className="nav-item"><span className="material-symbols-outlined">person</span>الملف الشخصي</Link>
                </nav>
            </aside>
            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
                            <span className="material-symbols-outlined">menu</span>
                        </button>
                        <h1>تأكيد الحجز</h1>
                    </div>
                </div>
                <div className="page-container">
                    <Suspense fallback={<div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>}>
                        <ConfirmationContent />
                    </Suspense>
                    <div className="footer" style={{ justifyContent: 'center' }}>
                        <p>© 2024 تـلي هـيـلث. جميع الحقوق محفوظة.</p>
                    </div>
                </div>
            </main>
        </div>
    );
}
