"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function AdminDashboard() {
    const { lang } = useLanguage();
    const t = translations[lang];
    const ta = t.admin;
    const tc = t.common;

    const [adminUser, setAdminUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const router = useRouter();

    const [stats, setStats] = useState({
        totalUsers: 0,
        totalDoctors: 0,
        totalConsultations: 0,
        monthlyRevenue: 0
    });

    const [recentActivities, setRecentActivities] = useState([]);
    const [specialtyDist, setSpecialtyDist] = useState([]);
    const [growthData, setGrowthData] = useState([]);

    useEffect(() => {
        const fetchAllData = async () => {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                router.push('/login');
                return;
            }

            const { data: adminData } = await supabase.from('admins').select('*').eq('id', user.id).single();
            if (adminData) setAdminUser(adminData);
            else {
                // If not in admins table, maybe they are not authorized?
                console.warn("Not an admin");
            }

            // Fetch Stats
            const [
                { count: userCount },
                { count: doctorCount },
                { count: appCount },
                { data: appRevenueData },
                { data: specialtyData },
                { data: rawUserData },
                { data: rawDocData }
            ] = await Promise.all([
                supabase.from('users').select('*', { count: 'exact', head: true }),
                supabase.from('doctors').select('*', { count: 'exact', head: true }),
                supabase.from('appointments').select('*', { count: 'exact', head: true }),
                supabase.from('appointments').select('payment_amount, doctors(consultation_fee)').not('payment_amount', 'is', null),
                supabase.from('doctors').select('specialty'),
                supabase.from('users').select('created_at'),
                supabase.from('doctors').select('created_at')
            ]);

            const revenue = appRevenueData?.reduce((acc, curr) => acc + (Number(curr.payment_amount) || curr.doctors?.consultation_fee || 0), 0) || 0;

            setStats({
                totalUsers: userCount || 0,
                totalDoctors: doctorCount || 0,
                totalConsultations: appCount || 0,
                monthlyRevenue: revenue
            });

            // Process Growth Data (Last 6 Months)
            const monthsAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
            const monthsFr = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
            const months = lang === 'ar' ? monthsAr : monthsFr;

            const last6Months = [];
            for (let i = 5; i >= 0; i--) {
                const d = new Date();
                // Ensure date is set to first of month to avoid issues with different length months
                d.setDate(1);
                d.setMonth(d.getMonth() - i);
                last6Months.push({ month: d.getMonth(), year: d.getFullYear(), users: 0, doctors: 0, label: months[d.getMonth()] });
            }

            rawUserData?.forEach(u => {
                const ud = new Date(u.created_at);
                const match = last6Months.find(m => m.month === ud.getMonth() && m.year === ud.getFullYear());
                if (match) match.users++;
            });

            rawDocData?.forEach(d => {
                const dd = new Date(d.created_at);
                const match = last6Months.find(m => m.month === dd.getMonth() && m.year === dd.getFullYear());
                if (match) match.doctors++;
            });

            setGrowthData(last6Months);

            // Process Specialties for Chart
            const specialtyCounts = specialtyData?.reduce((acc, curr) => {
                const s = curr.specialty || (lang === 'ar' ? 'أخرى' : 'Autre');
                acc[s] = (acc[s] || 0) + 1;
                return acc;
            }, {});

            if (specialtyCounts) {
                const total = specialtyData.length;
                const dist = Object.keys(specialtyCounts).map(key => ({
                    label: key,
                    count: specialtyCounts[key],
                    pct: Math.round((specialtyCounts[key] / total) * 100) + '%'
                })).sort((a, b) => parseInt(b.pct) - parseInt(a.pct)).slice(0, 5);
                setSpecialtyDist(dist);
            }

            // Fetch Recent Activities
            const [
                { data: newDoctors },
                { data: newAppointments }
            ] = await Promise.all([
                supabase.from('doctors').select('full_name, specialty, created_at').order('created_at', { ascending: false }).limit(3),
                supabase.from('appointments').select('id, appointment_time, doctors(full_name), users(full_name), status').order('created_at', { ascending: false }).limit(3)
            ]);

            const activities = [];
            newDoctors?.forEach(d => activities.push({
                icon: 'person_add',
                color: 'var(--success)',
                bg: 'var(--success-light)',
                text: lang === 'ar' ? `انضم د. ${d.full_name} كطبيب جديد (${d.specialty})` : `Dr. ${d.full_name} a rejoint (${d.specialty})`,
                time: formatDate(d.created_at)
            }));
            newAppointments?.forEach(a => activities.push({
                icon: 'event',
                color: 'var(--warning)',
                bg: 'var(--warning-light)',
                text: lang === 'ar' ? `تم حجز موعد جديد: ${a.users?.full_name || 'مريض'} مع د. ${a.doctors?.full_name || 'طبيب'}` : `Nouveau RDV: ${a.users?.full_name || 'Patient'} avec Dr. ${a.doctors?.full_name || 'Médecin'}`,
                time: formatDate(a.appointment_time)
            }));

            setRecentActivities(activities.sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 5));
            setLoading(false);
        };
        fetchAllData();
    }, [router, lang]);

    const formatDate = (dateStr) => {
        const d = new Date(dateStr);
        const now = new Date();
        const diff = Math.floor((now - d) / 60000); // mins
        if (diff < 60) return lang === 'ar' ? `${diff} دقيقة` : `${diff} min`;
        if (diff < 1440) return lang === 'ar' ? `${Math.floor(diff / 60)} ساعة` : `${Math.floor(diff / 60)} h`;
        return d.toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'fr-FR');
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>{tc.loading}</div>;

    const colors = ['var(--primary)', 'var(--success)', 'var(--warning)', 'var(--danger)', '#8b5cf6'];

    return (
        <div className="app-layout">
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo">
                    <h2>{ta.platformManager}</h2>
                    <span>{ta.medicalControlPanel}</span>
                </div>
                <nav className="sidebar-nav">
                    <Link href="/admin" className="nav-item active">
                        <span className="material-symbols-outlined">dashboard</span>
                        {ta.dashboard}
                    </Link>
                    <Link href="/admin/users" className="nav-item">
                        <span className="material-symbols-outlined">group</span>
                        {ta.users}
                    </Link>
                    <Link href="/admin/doctors" className="nav-item">
                        <span className="material-symbols-outlined">stethoscope</span>
                        {ta.doctors}
                    </Link>
                    <Link href="/admin/appointments" className="nav-item">
                        <span className="material-symbols-outlined">event</span>
                        {ta.appointments}
                    </Link>
                    <Link href="/admin/revenue" className="nav-item">
                        <span className="material-symbols-outlined">payments</span>
                        {ta.payments}
                    </Link>
                </nav>
                <div className="sidebar-user" style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 'auto' }}>
                    <div className="avatar" style={{ background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                        {adminUser?.full_name ? adminUser.full_name.charAt(0) : "A"}
                    </div>
                    <div className="user-info">
                        <h4>{adminUser?.full_name || tc.admin}</h4>
                        <p>{ta.platformManager}</p>
                    </div>
                </div>
                <button onClick={handleLogout} className="nav-item" style={{ background: 'transparent', border: 'none', cursor: 'pointer', textAlign: lang === 'ar' ? 'right' : 'left', marginTop: 16, width: '100%' }}>
                    <span className="material-symbols-outlined">logout</span>
                    {tc.logout}
                </button>
            </aside>

            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
                            <span className="material-symbols-outlined">menu</span>
                        </button>
                        <h1>{ta.systemOverview}</h1>
                    </div>
                    <div className="topbar-right">
                        <LanguageSwitcher />
                        <button className="icon-btn"><span className="material-symbols-outlined">notifications</span><span className="badge"></span></button>
                    </div>
                </div>

                <div className="page-container" style={{ textAlign: 'start' }}>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>{ta.performanceMonitor}</p>

                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>{ta.totalRegistered}</h4>
                                <div className="value">{stats.totalUsers.toLocaleString(lang === 'ar' ? 'ar-SA' : 'fr-FR')}</div>
                                <div className="trend up"><span className="material-symbols-outlined">trending_up</span> +12%</div>
                            </div>
                            <div className="stat-icon blue"><span className="material-symbols-outlined">group</span></div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>{ta.activeDoctors}</h4>
                                <div className="value">{stats.totalDoctors.toLocaleString(lang === 'ar' ? 'ar-SA' : 'fr-FR')}</div>
                                <div className="trend up"><span className="material-symbols-outlined">trending_up</span> +5%</div>
                            </div>
                            <div className="stat-icon green"><span className="material-symbols-outlined">stethoscope</span></div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>{ta.totalAppointments}</h4>
                                <div className="value">{stats.totalConsultations.toLocaleString(lang === 'ar' ? 'ar-SA' : 'fr-FR')}</div>
                                <div className="trend down"><span className="material-symbols-outlined">trending_down</span> -2%</div>
                            </div>
                            <div className="stat-icon orange"><span className="material-symbols-outlined">event</span></div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>{ta.revenue}</h4>
                                <div className="value">{stats.monthlyRevenue.toLocaleString(lang === 'ar' ? 'ar-SA' : 'fr-FR')} {lang === 'ar' ? 'أوقية' : 'MRU'}</div>
                                <div className="trend up"><span className="material-symbols-outlined">trending_up</span> +24%</div>
                            </div>
                            <div className="stat-icon purple"><span className="material-symbols-outlined">payments</span></div>
                        </div>
                    </div>

                    <div className="grid-2">
                        <div className="card">
                            <div className="card-header">
                                <h3>{ta.registrationGrowth}</h3>
                            </div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 20 }}>{ta.growthDesc}</p>
                            <div style={{ height: 200, display: 'flex', alignItems: 'flex-end', gap: 12, paddingBottom: 25, position: 'relative' }}>
                                {growthData.map((d, i) => {
                                    const maxVal = Math.max(...growthData.map(x => Math.max(x.users, x.doctors)), 1);
                                    const userH = (d.users / maxVal) * 150;
                                    const docH = (d.doctors / maxVal) * 150;
                                    return (
                                        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, width: '100%', justifyContent: 'center' }}>
                                                <div title={lang === 'ar' ? `مرضى: ${d.users}` : `Patients: ${d.users}`} style={{ width: 8, height: userH, background: 'var(--primary)', borderRadius: '4px 4px 0 0', minHeight: 4 }}></div>
                                                <div title={lang === 'ar' ? `أطباء: ${d.doctors}` : `Médecins: ${d.doctors}`} style={{ width: 8, height: docH, background: 'var(--success)', borderRadius: '4px 4px 0 0', minHeight: 4 }}></div>
                                            </div>
                                            <span style={{ fontSize: 10, color: 'var(--text-secondary)', position: 'absolute', bottom: 0 }}>{d.label}</span>
                                        </div>
                                    )
                                })}
                            </div>
                            <div style={{ display: 'flex', gap: 16, marginTop: 12, justifyContent: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                                    <div style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--primary)' }}></div> {tc.patient}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                                    <div style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--success)' }}></div> {tc.doctor}
                                </div>
                            </div>
                        </div>

                        <div className="card">
                            <div className="card-header">
                                <h3>{ta.appointmentsBySpecialty}</h3>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 16 }}>
                                {specialtyDist.map((item, i) => (
                                    <div key={i}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                                            <span>{item.label}</span>
                                            <span style={{ fontWeight: 600 }}>{item.pct}</span>
                                        </div>
                                        <div style={{ height: 6, background: 'var(--bg-secondary)', borderRadius: 3, overflow: 'hidden' }}>
                                            <div style={{ width: item.pct, height: '100%', background: colors[i % colors.length], borderRadius: 3 }}></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="card" style={{ marginTop: 24 }}>
                        <div className="card-header">
                            <h3>{ta.recentActivities}</h3>
                            <button className="btn btn-outline btn-sm">{tc.viewAll}</button>
                        </div>
                        <div className="activity-list" style={{ marginTop: 16 }}>
                            {recentActivities.length === 0 ? (
                                <p style={{ textAlign: "center", padding: 20, color: "var(--text-secondary)" }}>{ta.noActivities}</p>
                            ) : (
                                recentActivities.map((act, i) => (
                                    <div key={i} className="activity-item" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 0', borderBottom: i === recentActivities.length - 1 ? 'none' : '1px solid var(--border)' }}>
                                        <div style={{ width: 36, height: 36, borderRadius: 10, background: act.bg, color: act.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>{act.icon}</span>
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <p style={{ fontSize: 14, fontWeight: 500 }}>{act.text}</p>
                                            <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{act.time}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
