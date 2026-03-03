"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function DoctorDashboard() {
    const [stats, setStats] = useState({ patients: 0, todayApts: 0, revenue: 0 });
    const [appointments, setAppointments] = useState([]);
    const [doctorInfo, setDoctorInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                setLoading(false);
                return;
            }

            const { data: profile } = await supabase
                .from('doctors')
                .select(`id, full_name, specialty, consultation_fee`)
                .eq('id', user.id)
                .single();
            if (profile) setDoctorInfo(profile);

            // Fetch all doctor's appointments (all statuses)
            const { data: allApts, error: aptError } = await supabase
                .from('appointments')
                .select(`id, appointment_time, status, reason, patient_id, payment_amount, users!patient_id(full_name, avatar_url)`)
                .eq('doctor_id', user.id)
                .order('appointment_time', { ascending: true });

            if (aptError) console.error("Error fetching doctor's appointments:", aptError);

            if (allApts) {
                const now = new Date();
                const todayStr = now.toDateString();

                // Future or Today's Appointments for the list (unfiltered by time, just by day)
                const futureApts = allApts.filter(a => {
                    const dDate = new Date(a.appointment_time);
                    return dDate >= now || dDate.toDateString() === todayStr;
                });
                setAppointments(futureApts);

                // Stats calculation
                const uniquePatients = new Set(allApts.map(a => a.patient_id));
                const todayAptsCount = allApts.filter(a => {
                    const aptDate = new Date(a.appointment_time).toDateString();
                    return aptDate === new Date().toDateString();
                }).length;

                // Real Revenue calculation based on confirmed/completed
                const realRevenue = allApts
                    .filter(a => ['confirmed', 'completed'].includes(a.status))
                    .reduce((acc, curr) => acc + (Number(curr.payment_amount) || profile?.consultation_fee || 0), 0);

                setStats({
                    patients: uniquePatients.size,
                    todayApts: todayAptsCount,
                    revenue: realRevenue
                });
            }
            setLoading(false);
        };
        fetchDashboardData();
    }, []);

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>;

    // Safety check just in case doctor hasn't set up info
    const specialty = doctorInfo?.specialty || "طبيب";

    return (
        <div className="app-layout">
            {/* Sidebar Backdrop */}
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo"><h2>تلي هيلث - للطبيب</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/doctor-dashboard" className="nav-item active"><span className="material-symbols-outlined">dashboard</span>لوحة التحكم</Link>
                    <Link href="/appointments" className="nav-item"><span className="material-symbols-outlined">calendar_today</span>جدول المواعيد</Link>
                    <Link href="/messages" className="nav-item"><span className="material-symbols-outlined">mail</span>الرسائل</Link>
                    <Link href="/profile" className="nav-item"><span className="material-symbols-outlined">person</span>الملف الشخصي</Link>
                </nav>
                <div className="sidebar-nav" style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                    <button onClick={async () => { await supabase.auth.signOut(); window.location.href = '/login'; }} className="nav-item" style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'right' }}>
                        <span className="material-symbols-outlined">logout</span>
                        تسجيل الخروج
                    </button>
                </div>
            </aside>
            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
                            <span className="material-symbols-outlined">menu</span>
                        </button>
                        <div>
                            <h1>مرحباً، {doctorInfo?.full_name || "دكتور"}</h1>
                            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{specialty}</p>
                        </div>
                    </div>
                </div>
                <div className="page-container">
                    <div className="stats-grid" style={{ marginBottom: 24, gridTemplateColumns: 'repeat(3, 1fr)' }}>
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>المرضى</h4>
                                <div className="stat-value">{stats.patients}</div>
                            </div>
                            <div className="stat-icon blue"><span className="material-symbols-outlined">group</span></div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>مواعيد اليوم</h4>
                                <div className="stat-value">{stats.todayApts}</div>
                            </div>
                            <div className="stat-icon green"><span className="material-symbols-outlined">calendar_today</span></div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>الإيرادات المتوقعة</h4>
                                <div className="stat-value">{stats.revenue} أوقية</div>
                            </div>
                            <div className="stat-icon orange"><span className="material-symbols-outlined">payments</span></div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <h3>المواعيد القادمة</h3>
                        </div>
                        {appointments.length === 0 ? (
                            <p style={{ padding: 20, color: 'var(--text-muted)', textAlign: 'center' }}>لا توجد مواعيد قادمة.</p>
                        ) : (
                            appointments.map((apt, i) => {
                                const date = new Date(apt.appointment_time);
                                return (
                                    <div key={apt.id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', borderBottom: i < appointments.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
                                        {apt.users?.avatar_url ? (
                                            <img src={apt.users.avatar_url} style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover' }} alt="Avatar" />
                                        ) : (
                                            <div className="avatar" style={{ background: 'var(--primary)', color: 'white', width: 44, height: 44 }}>
                                                {apt.users?.full_name?.charAt(0) || "م"}
                                            </div>
                                        )}
                                        <div style={{ flex: 1 }}>
                                            <h4 style={{ fontSize: 15, fontWeight: 700 }}>{apt.users?.full_name || "مريض"}</h4>
                                            <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{apt.reason || "استشارة عامة"}</p>
                                        </div>
                                        <div style={{ textAlign: 'left', marginLeft: 20 }}>
                                            <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)' }}>{date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</p>
                                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                        </div>
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            <Link href={`/video-consultation?id=${apt.id}`} className="btn btn-primary btn-sm">
                                                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>videocam</span> بدء
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
