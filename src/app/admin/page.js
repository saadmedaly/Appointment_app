"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
    const [adminUser, setAdminUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const [stats, setStats] = useState({
        totalUsers: 0,
        totalDoctors: 0,
        totalConsultations: 0,
        monthlyRevenue: 0
    });

    const [recentActivities, setRecentActivities] = useState([]);
    const [specialtyDist, setSpecialtyDist] = useState([]);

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
                { data: specialtyData }
            ] = await Promise.all([
                supabase.from('users').select('*', { count: 'exact', head: true }),
                supabase.from('doctors').select('*', { count: 'exact', head: true }),
                supabase.from('appointments').select('*', { count: 'exact', head: true }),
                supabase.from('appointments').select('payment_amount, doctors(consultation_fee)').not('payment_amount', 'is', null),
                supabase.from('doctors').select('specialty')
            ]);

            const revenue = appRevenueData?.reduce((acc, curr) => acc + (Number(curr.payment_amount) || curr.doctors?.consultation_fee || 0), 0) || 0;

            setStats({
                totalUsers: userCount || 0,
                totalDoctors: doctorCount || 0,
                totalConsultations: appCount || 0,
                monthlyRevenue: revenue
            });

            // Process Specialties for Chart
            const specialtyCounts = specialtyData?.reduce((acc, curr) => {
                const s = curr.specialty || 'أخرى';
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
                text: `انضم د. ${d.full_name} كطبيب جديد (${d.specialty})`,
                time: formatDate(d.created_at)
            }));
            newAppointments?.forEach(a => activities.push({
                icon: 'event',
                color: 'var(--warning)',
                bg: 'var(--warning-light)',
                text: `تم حجز موعد جديد: ${a.users?.full_name || 'مريض'} مع د. ${a.doctors?.full_name || 'طبيب'}`,
                time: formatDate(a.appointment_time)
            }));

            setRecentActivities(activities.sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 5));
            setLoading(false);
        };
        fetchAllData();
    }, [router]);

    const formatDate = (dateStr) => {
        const d = new Date(dateStr);
        const now = new Date();
        const diff = Math.floor((now - d) / 60000); // mins
        if (diff < 60) return `${diff} دقيقة`;
        if (diff < 1440) return `${Math.floor(diff / 60)} ساعة`;
        return d.toLocaleDateString('ar-SA');
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>;

    const colors = ['var(--primary)', 'var(--success)', 'var(--warning)', 'var(--danger)', '#8b5cf6'];

    return (
        <div className="app-layout">
            <aside className="sidebar" dir="rtl">
                <div className="sidebar-logo">
                    <h2>مدير المنصة</h2>
                    <span>لوحة التحكم الطبية</span>
                </div>
                <nav className="sidebar-nav">
                    <Link href="/admin" className="nav-item active">
                        <span className="material-symbols-outlined">dashboard</span>
                        لوحة القيادة
                    </Link>
                    <Link href="/admin/users" className="nav-item">
                        <span className="material-symbols-outlined">group</span>
                        المستخدمين
                    </Link>
                    <Link href="/admin/doctors" className="nav-item">
                        <span className="material-symbols-outlined">stethoscope</span>
                        الأطباء
                    </Link>
                    <Link href="/admin/appointments" className="nav-item">
                        <span className="material-symbols-outlined">event</span>
                        المواعيد
                    </Link>
                    <Link href="/admin/revenue" className="nav-item">
                        <span className="material-symbols-outlined">payments</span>
                        المدفوعات
                    </Link>
                </nav>
                <div className="sidebar-user" style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 'auto' }}>
                    <div className="avatar" style={{ background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                        {adminUser?.full_name ? adminUser.full_name.charAt(0) : "أ"}
                    </div>
                    <div className="user-info">
                        <h4>{adminUser?.full_name || "مدير النظام"}</h4>
                        <p>المشرف العام</p>
                    </div>
                </div>
                <button onClick={handleLogout} className="nav-item" style={{ background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'right', marginTop: 16, width: '100%' }}>
                    <span className="material-symbols-outlined">logout</span>
                    تسجيل الخروج
                </button>
            </aside>

            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left"><h1>نظرة عامة على النظام</h1></div>
                    <div className="topbar-right">
                        <button className="icon-btn"><span className="material-symbols-outlined">notifications</span><span className="badge"></span></button>
                    </div>
                </div>

                <div className="page-container">
                    <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>متابعة الأداء الحي لمنصة الاستشارات الطبية</p>

                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>إجمالي المسجلين</h4>
                                <div className="stat-value">{stats.totalUsers.toLocaleString()}</div>
                                <div className="stat-change positive">
                                    <span className="material-symbols-outlined" style={{ fontSize: 14 }}>trending_up</span>
                                    بناءً على السجلات الفعلية
                                </div>
                            </div>
                            <div className="stat-icon blue"><span className="material-symbols-outlined">group</span></div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>الأطباء النشطون</h4>
                                <div className="stat-value">{stats.totalDoctors}</div>
                                <div className="stat-change positive">
                                    <span className="material-symbols-outlined" style={{ fontSize: 14 }}>trending_up</span>
                                    الكادر الطبي المسجل
                                </div>
                            </div>
                            <div className="stat-icon green"><span className="material-symbols-outlined">stethoscope</span></div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>إجمالي المواعيد</h4>
                                <div className="stat-value">{stats.totalConsultations}</div>
                                <div className="stat-change positive">
                                    <span className="material-symbols-outlined" style={{ fontSize: 14 }}>trending_up</span>
                                    استشارات محجوزة
                                </div>
                            </div>
                            <div className="stat-icon orange"><span className="material-symbols-outlined">video_call</span></div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-info">
                                <h4>الإيرادات</h4>
                                <div className="stat-value">{stats.monthlyRevenue.toLocaleString()} MRU</div>
                                <div className="stat-change positive">
                                    <span className="material-symbols-outlined" style={{ fontSize: 14 }}>trending_up</span>
                                    المدفوعات المؤكدة
                                </div>
                            </div>
                            <div className="stat-icon blue"><span className="material-symbols-outlined">payments</span></div>
                        </div>
                    </div>

                    <div className="grid-2" style={{ marginBottom: 24 }}>
                        <div className="card">
                            <div className="card-header"><h3>نمو التسجيل</h3></div>
                            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>معدل نمو قاعدة البيانات للأطباء والمرضى</p>
                            <div style={{ height: 200, background: 'var(--bg)', borderRadius: 'var(--radius)', display: 'flex', alignItems: 'flex-end', padding: '16px', gap: 8 }}>
                                {[40, 55, 45, 60, 50, 65, 70, 85, 75, 90, 80, 95].map((h, i) => (
                                    <div key={i} style={{ flex: 1, display: 'flex', gap: 2, alignItems: 'flex-end', height: '100%' }}>
                                        <div style={{ flex: 1, height: `${h}%`, background: 'var(--primary)', borderRadius: '4px 4px 0 0', opacity: 0.7 }}></div>
                                        <div style={{ flex: 1, height: `${h * 0.6}%`, background: 'var(--success)', borderRadius: '4px 4px 0 0', opacity: 0.7 }}></div>
                                    </div>
                                ))}
                            </div>
                            <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
                                    <div style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--primary)' }}></div>
                                    مرضى
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
                                    <div style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--success)' }}></div>
                                    أطباء
                                </div>
                            </div>
                        </div>

                        <div className="card">
                            <div className="card-header"><h3>المواعيد حسب التخصص</h3></div>
                            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                                <div style={{ width: 160, height: 160, borderRadius: '50%', background: `conic-gradient(${specialtyDist.map((item, i) => `${colors[i]} 0 ${parseInt(item.pct)}%`).join(', ')})`, position: 'relative' }}>
                                    <div style={{ position: 'absolute', inset: 30, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>التنوع</p>
                                        <p style={{ fontSize: 18, fontWeight: 800 }}>{specialtyDist.length}</p>
                                    </div>
                                </div>
                                <div style={{ flex: 1 }}>
                                    {specialtyDist.map((item, i) => (
                                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                            <div style={{ width: 10, height: 10, borderRadius: 3, background: colors[i] }}></div>
                                            <span style={{ fontSize: 13, flex: 1 }}>{item.label}</span>
                                            <span style={{ fontSize: 13, fontWeight: 600 }}>{item.count}</span>
                                        </div>
                                    ))}
                                    {specialtyDist.length === 0 && <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>لا توجد بيانات متاحة</p>}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header"><h3>أحدث النشاطات الحقيقية</h3></div>
                        {recentActivities.map((item, i) => (
                            <div key={i} className="notification-item">
                                <div className="notif-icon" style={{ background: item.bg, color: item.color }}>
                                    <span className="material-symbols-outlined">{item.icon}</span>
                                </div>
                                <div className="notif-content"><p>{item.text}</p></div>
                                <span className="notif-time">{item.time}</span>
                            </div>
                        ))}
                        {recentActivities.length === 0 && (
                            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>لا توجد نشاطات مؤخراً</div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
