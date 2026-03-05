"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";

export default function DoctorDashboard() {
    const { lang } = useLanguage();
    const t = translations[lang];
    const td = t.doctorDashboard;
    const tc = t.common;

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

            const { data: allApts, error: aptError } = await supabase
                .from('appointments')
                .select(`id, appointment_time, status, reason, patient_id, payment_amount, patient_name, users(full_name, avatar_url)`)
                .eq('doctor_id', user.id)
                .order('appointment_time', { ascending: true });

            if (aptError) console.error("Error fetching doctor's appointments:", aptError);

            if (allApts) {
                const now = new Date();
                const todayStr = now.toDateString();

                const futureApts = allApts.filter(a => {
                    const dDate = new Date(a.appointment_time);
                    return dDate >= now || dDate.toDateString() === todayStr;
                });
                setAppointments(futureApts);

                const uniquePatients = new Set(allApts.map(a => a.patient_id));
                const todayAptsCount = allApts.filter(a => {
                    const aptDate = new Date(a.appointment_time).toDateString();
                    return aptDate === new Date().toDateString();
                }).length;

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

    const handleLogout = async () => {
        await supabase.auth.signOut();
        window.location.href = '/login';
    };

    if (loading) return <div style={{ padding: 40, textAlign: 'center', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{tc.loading}</div>;

    const specialty = doctorInfo?.specialty || (lang === 'ar' ? "طبيب" : "Médecin");

    return (
        <div className="app-layout">
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo"><h2>{td.doctorPanel}</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/doctor-dashboard" className="nav-item active"><span className="material-symbols-outlined">dashboard</span>{tc.dashboard}</Link>
                    <Link href="/appointments" className="nav-item"><span className="material-symbols-outlined">calendar_today</span>{td.appointmentsSchedule}</Link>
                    <Link href="/messages" className="nav-item"><span className="material-symbols-outlined">mail</span>{t.profile.messages}</Link>
                    <Link href="/profile" className="nav-item"><span className="material-symbols-outlined">person</span>{tc.profile}</Link>
                </nav>
                <div className="sidebar-nav" style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                    <button onClick={handleLogout} className="nav-item" style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: lang === 'ar' ? 'right' : 'left' }}>
                        <span className="material-symbols-outlined">logout</span>
                        {tc.logout}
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
                            <h1>{td.welcomeDoctor}، {doctorInfo?.full_name?.split(' ')[0] || (lang === 'ar' ? "دكتور" : "Docteur")}</h1>
                            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{specialty}</p>
                        </div>
                    </div>
                </div>
                <div className="page-container" style={{ textAlign: 'start' }}>
                    <div className="stats-grid" style={{ marginBottom: 24, gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>{td.patients}</h4>
                                <div className="stat-value">{stats.patients}</div>
                            </div>
                            <div className="stat-icon blue"><span className="material-symbols-outlined">group</span></div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>{td.todayAppointments}</h4>
                                <div className="stat-value">{stats.todayApts}</div>
                            </div>
                            <div className="stat-icon green"><span className="material-symbols-outlined">calendar_today</span></div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>{td.expectedRevenue}</h4>
                                <div className="stat-value">{stats.revenue} {lang === 'ar' ? 'أوقية' : 'MRU'}</div>
                            </div>
                            <div className="stat-icon orange"><span className="material-symbols-outlined">payments</span></div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <h3>{t.patientAppointments.upcoming}</h3>
                        </div>
                        {appointments.length === 0 ? (
                            <p style={{ padding: 20, color: 'var(--text-muted)', textAlign: 'center' }}>{td.noUpcomingApts}</p>
                        ) : (
                            appointments.map((apt, i) => {
                                const date = new Date(apt.appointment_time);
                                return (
                                    <div key={apt.id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', borderBottom: i < appointments.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
                                        {apt.users?.avatar_url ? (
                                            <img src={apt.users.avatar_url} style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover' }} alt="Avatar" />
                                        ) : (
                                            <div className="avatar" style={{ background: 'var(--primary)', color: 'white', width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', fontWeight: 700, fontSize: 18 }}>
                                                {(apt.users?.full_name || apt.patient_name || 'م').charAt(0).toUpperCase()}
                                            </div>
                                        )}
                                        <div style={{ flex: 1 }}>
                                            <h4 style={{ fontSize: 15, fontWeight: 700 }}>
                                                {apt.users?.full_name || apt.patient_name || (lang === 'ar' ? 'مريض' : 'Patient')}
                                            </h4>
                                            <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{apt.reason || td.generalConsultation}</p>
                                        </div>
                                        <div style={{ textAlign: lang === 'ar' ? 'left' : 'right', marginLeft: lang === 'ar' ? 20 : 0 }}>
                                            <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)' }}>{date.toLocaleTimeString(lang === 'ar' ? 'ar-SA' : 'fr-FR', { hour: '2-digit', minute: '2-digit' })}</p>
                                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{date.toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                        </div>
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            <Link href={`/video-consultation?id=${apt.id}`} className="btn btn-primary btn-sm">
                                                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>videocam</span> {td.startConsultation}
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
