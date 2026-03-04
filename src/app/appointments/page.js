"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";

export default function AppointmentsPage() {
    const { lang } = useLanguage();
    const t = translations[lang];
    const ta = t.patientAppointments;
    const tc = t.common;

    const [activeTab, setActiveTab] = useState("upcoming");
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    useEffect(() => {
        const fetchAppointments = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                setLoading(false);
                return;
            }

            const { data, error: aptError } = await supabase
                .from('appointments')
                .select(`
                    id, appointment_time, status, reason, payment_amount, currency,
                    doctors!doctor_id(id, specialty, full_name, avatar_url, consultation_fee)
                `)
                .eq('patient_id', user.id)
                .order('appointment_time', { ascending: false });

            if (aptError) console.error("Patient query error:", aptError);
            if (data) {
                const now = new Date();
                const today = now.toDateString();

                const mapped = data.map(apt => {
                    const dDate = new Date(apt.appointment_time);
                    const isToday = dDate.toDateString() === today;

                    return {
                        id: apt.id,
                        doctorName: apt.doctors?.full_name || (lang === 'ar' ? "طبيب" : "Médecin"),
                        specialty: apt.doctors?.specialty || (lang === 'ar' ? "عام" : "Généraliste"),
                        date: dDate.toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
                        time: dDate.toLocaleTimeString(lang === 'ar' ? 'ar-SA' : 'fr-FR', { hour: '2-digit', minute: '2-digit' }),
                        type: ta.videoConsultation,
                        status: apt.status,
                        avatar: apt.doctors?.avatar_url || "/images/doctor-female-1.png",
                        price: Number(apt.payment_amount) || apt.doctors?.consultation_fee || 0,
                        currency: lang === 'ar' ? 'د.ج' : 'DA',
                        isUpcoming: dDate >= now || isToday
                    };
                });
                setAppointments(mapped);
            }
            setLoading(false);
        };
        fetchAppointments();
    }, [lang]);

    const upcomingAppointments = appointments.filter(a => a.isUpcoming);
    const pastAppointments = appointments.filter(a => !a.isUpcoming);

    const activeList = activeTab === "upcoming" ? upcomingAppointments : pastAppointments;

    const getStatusText = (status) => {
        if (status === 'confirmed') return t.admin.confirmed;
        if (status === 'completed') return t.admin.completed;
        if (status === 'cancelled') return t.admin.cancelled;
        return t.admin.pending;
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            "confirmed": { bg: "var(--success-light)", color: "var(--success)" },
            "pending": { bg: "var(--warning-light)", color: "var(--warning)" },
            "completed": { bg: "var(--info-light)", color: "var(--info)" },
            "cancelled": { bg: "var(--danger-light)", color: "var(--danger)" }
        };
        const config = statusConfig[status] || statusConfig["pending"];
        return (
            <span style={{
                background: config.bg,
                color: config.color,
                padding: '4px 12px',
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 600
            }}>
                {getStatusText(status)}
            </span>
        );
    };

    return (
        <div className="app-layout">
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo"><h2>{lang === 'ar' ? 'تـيـلي هـيـلث' : 'TeleHealth'}</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/" className="nav-item">
                        <span className="material-symbols-outlined">home</span>{t.auth.home}
                    </Link>
                    <Link href="/doctors" className="nav-item">
                        <span className="material-symbols-outlined">search</span>{t.home.findDoctor}
                    </Link>
                    <Link href="/appointments" className="nav-item active">
                        <span className="material-symbols-outlined">calendar_today</span>{tc.appointments}
                    </Link>
                    <Link href="/profile" className="nav-item">
                        <span className="material-symbols-outlined">person</span>{tc.profile}
                    </Link>
                </nav>
            </aside>

            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
                            <span className="material-symbols-outlined">menu</span>
                        </button>
                        <div className="breadcrumb" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <Link href="/" style={{ color: 'var(--text-muted)' }}>{t.auth.home}</Link>
                            <span className="separator">/</span>
                            <span className="current" style={{ fontWeight: 600 }}>{tc.appointments}</span>
                        </div>
                    </div>
                    <div className="topbar-right">
                        <Link href="/doctors" className="btn btn-primary">
                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span>
                            {ta.bookNew}
                        </Link>
                    </div>
                </div>

                <div className="page-container" style={{ textAlign: 'start' }}>
                    <div className="stats-grid" style={{ marginBottom: 24 }}>
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>{ta.upcoming}</h4>
                                <p className="stat-value" style={{ color: 'var(--primary)' }}>{upcomingAppointments.length}</p>
                            </div>
                            <div className="stat-icon blue">
                                <span className="material-symbols-outlined">event_upcoming</span>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>{ta.completed}</h4>
                                <p className="stat-value" style={{ color: 'var(--success)' }}>
                                    {pastAppointments.filter(a => a.status === "completed").length}
                                </p>
                            </div>
                            <div className="stat-icon green">
                                <span className="material-symbols-outlined">check_circle</span>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>{ta.cancelled}</h4>
                                <p className="stat-value" style={{ color: 'var(--danger)' }}>
                                    {pastAppointments.filter(a => a.status === "cancelled").length}
                                </p>
                            </div>
                            <div className="stat-icon red">
                                <span className="material-symbols-outlined">cancel</span>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>{ta.totalSpending}</h4>
                                <p className="stat-value">
                                    {pastAppointments.filter(a => a.status === "completed").reduce((sum, a) => sum + a.price, 0)} {lang === 'ar' ? 'د.ج' : 'DA'}
                                </p>
                            </div>
                            <div className="stat-icon orange">
                                <span className="material-symbols-outlined">payments</span>
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="tabs-container" style={{ borderBottom: '2px solid var(--border-light)', marginBottom: 20 }}>
                            <div style={{ display: 'flex', gap: 32, whiteSpace: 'nowrap' }}>
                                <button
                                    onClick={() => setActiveTab("upcoming")}
                                    style={{
                                        background: 'none',
                                        padding: '12px 0',
                                        fontWeight: 600,
                                        fontSize: 14,
                                        color: activeTab === "upcoming" ? 'var(--primary)' : 'var(--text-secondary)',
                                        borderBottom: activeTab === "upcoming" ? '2px solid var(--primary)' : '2px solid transparent',
                                        transition: 'all 0.2s',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {ta.upcoming} ({upcomingAppointments.length})
                                </button>
                                <button
                                    onClick={() => setActiveTab("past")}
                                    style={{
                                        background: 'none',
                                        padding: '12px 0',
                                        fontWeight: 600,
                                        fontSize: 14,
                                        color: activeTab === "past" ? 'var(--primary)' : 'var(--text-secondary)',
                                        borderBottom: activeTab === "past" ? '2px solid var(--primary)' : '2px solid transparent',
                                        transition: 'all 0.2s',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {ta.past} ({pastAppointments.length})
                                </button>
                            </div>
                        </div>

                        {loading ? (
                            <div style={{ padding: 40, textAlign: "center" }}>{ta.loadingAppointments}</div>
                        ) : activeList.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                                <span className="material-symbols-outlined" style={{ fontSize: 64, color: 'var(--text-muted)', opacity: 0.5 }}>
                                    event_busy
                                </span>
                                <h3 style={{ marginTop: 16, fontSize: 18, fontWeight: 600, color: 'var(--text-secondary)' }}>
                                    {ta.noAppointments}
                                </h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 8 }}>
                                    {ta.noAppointmentsDesc}
                                </p>
                                <Link href="/doctors" className="btn btn-primary" style={{ marginTop: 20 }}>
                                    {ta.bookNew}
                                </Link>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gap: 16 }}>
                                {activeList.map(appointment => (
                                    <div
                                        key={appointment.id}
                                        className="appointment-item"
                                        style={{
                                            display: 'flex',
                                            gap: 16,
                                            padding: 16,
                                            background: 'var(--bg)',
                                            borderRadius: 'var(--radius)',
                                            border: '1px solid var(--border-light)'
                                        }}
                                    >
                                        <img
                                            src={appointment.avatar}
                                            alt={appointment.doctorName}
                                            style={{
                                                width: 80,
                                                height: 80,
                                                borderRadius: 'var(--radius)',
                                                objectFit: 'cover'
                                            }}
                                        />
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 8 }}>
                                                <div>
                                                    <h4 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>
                                                        {appointment.doctorName}
                                                    </h4>
                                                    <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                                                        {appointment.specialty}
                                                    </p>
                                                </div>
                                                {getStatusBadge(appointment.status)}
                                            </div>

                                            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 12, fontSize: 13 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>calendar_today</span>
                                                    {appointment.date}
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>schedule</span>
                                                    {appointment.time}
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>videocam</span>
                                                    {appointment.type}
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>payments</span>
                                                    {appointment.price} {lang === 'ar' ? 'د.ج' : 'DA'}
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', gap: 8 }}>
                                                {activeTab === "upcoming" && (
                                                    <>
                                                        <Link href={`/messages?doctor=${appointment.id}`} className="btn btn-outline btn-sm">
                                                            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>chat</span>
                                                            {ta.messageDoctor}
                                                        </Link>
                                                        <button
                                                            className="btn btn-outline btn-sm"
                                                            style={{ color: 'var(--danger)' }}
                                                            onClick={() => confirm(ta.confirmCancel)}
                                                        >
                                                            {ta.cancelAppointment}
                                                        </button>
                                                    </>
                                                )}
                                                {activeTab === "past" && appointment.status === "completed" && (
                                                    <Link href={`/rating?appointment=${appointment.id}`} className="btn btn-outline btn-sm">
                                                        <span className="material-symbols-outlined" style={{ fontSize: 14 }}>star</span>
                                                        {ta.rateDoctor}
                                                    </Link>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
