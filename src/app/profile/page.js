"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";

export default function ProfilePage() {
    const { lang } = useLanguage();
    const t = translations[lang];
    const tp = t.profile;
    const tc = t.common;

    const router = useRouter();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user: authUser } } = await supabase.auth.getUser();
            if (!authUser) {
                router.push('/login');
                return;
            }

            let { data: profile } = await supabase
                .from('users')
                .select('*')
                .eq('id', authUser.id)
                .single();

            let role = 'patient';

            if (!profile) {
                const { data: docProfile } = await supabase
                    .from('doctors')
                    .select('*')
                    .eq('id', authUser.id)
                    .single();

                if (docProfile) {
                    profile = docProfile;
                    role = 'doctor';
                }
            }

            if (profile) {
                setUser({ ...profile, role });
            }
            setLoading(false);
        };

        fetchUser();
    }, [router]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    if (loading) return <div style={{ padding: 40, textAlign: 'center', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{tc.loading}</div>;

    if (!user) return <div style={{ padding: 40, textAlign: 'center' }}>{tp.errorLoading}</div>;

    const navItems = [
        { label: tc.dashboard, icon: 'dashboard', href: user.role === 'doctor' ? '/doctor-dashboard' : '/' },
        { label: tp.myAppointments, icon: 'calendar_today', href: '/appointments' },
        { label: tp.messages, icon: 'chat', href: '/messages' },
        { label: tp.myProfile, icon: 'person', href: '/profile', active: true },
    ];

    return (
        <div className="app-layout">
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo"><h2>{lang === 'ar' ? 'تـيـلي هـيـلث' : 'TeleHealth'}</h2></div>
                <nav className="sidebar-nav">
                    {navItems.map((item, idx) => (
                        <Link key={idx} href={item.href} className={`nav-item ${item.active ? 'active' : ''}`}>
                            <span className="material-symbols-outlined">{item.icon}</span>
                            {item.label}
                        </Link>
                    ))}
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
                        <h1>{tp.myProfile}</h1>
                    </div>
                    <div className="topbar-right">
                        <Link href="/profile/edit" className="btn btn-primary btn-sm">
                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>edit</span>
                            {tp.editProfile}
                        </Link>
                    </div>
                </div>
                <div className="page-container" style={{ textAlign: 'start' }}>
                    <div className="profile-layout grid-2">
                        <div>
                            <div className="card" style={{ textAlign: 'center', marginBottom: 24 }}>
                                <img
                                    src={user.avatar_url || (user.role === 'doctor' ? "/images/doctor-male-1.png" : "/images/patient-avatar.png")}
                                    className="avatar-xl"
                                    style={{ margin: '0 auto 16px', borderRadius: '50%', width: 100, height: 100, objectFit: 'cover' }}
                                    alt="Avatar"
                                />
                                <h2 style={{ fontSize: 18, fontWeight: 800 }}>{user.full_name}</h2>
                                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                                    {user.role === 'doctor' ? tc.doctor : tc.patient}
                                </p>
                                <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border-light)' }}>
                                    <p style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                                        <span className="material-symbols-outlined" style={{ fontSize: 14 }}>email</span>
                                        {user.email}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="card">
                            <div className="card-header">
                                <h3>{tp.personalInfo}</h3>
                            </div>
                            <div className="grid-2">
                                <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                        <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--primary)' }}>person</span>
                                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tp.fullName}</span>
                                    </div>
                                    <p style={{ fontSize: 14, fontWeight: 600 }}>{user.full_name}</p>
                                </div>
                                <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                        <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--primary)' }}>phone</span>
                                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tp.phone}</span>
                                    </div>
                                    <p style={{ fontSize: 14, fontWeight: 600 }}>{user.phone || tp.notRegistered}</p>
                                </div>
                                {user.role === 'doctor' ? (
                                    <>
                                        <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                                <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--primary)' }}>medical_services</span>
                                                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.admin.specialty || (lang === 'ar' ? 'التخصص' : 'Spécialité')}</span>
                                            </div>
                                            <p style={{ fontSize: 14, fontWeight: 600 }}>{user.specialty || (lang === 'ar' ? 'طبيب عام' : 'Généraliste')}</p>
                                        </div>
                                        <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                                <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--primary)' }}>payments</span>
                                                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{lang === 'ar' ? 'سعر الكشف' : 'Prix consultation'}</span>
                                            </div>
                                            <p style={{ fontSize: 14, fontWeight: 600 }}>{user.consultation_fee || 1500} {lang === 'ar' ? 'د.ج' : 'DA'}</p>
                                        </div>
                                        <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)', gridColumn: 'span 2' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                                <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--primary)' }}>history_edu</span>
                                                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tp.bio}</span>
                                            </div>
                                            <p style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.6 }}>{user.bio || tp.noBio}</p>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                                <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--primary)' }}>location_on</span>
                                                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tp.city}</span>
                                            </div>
                                            <p style={{ fontSize: 14, fontWeight: 600 }}>{user.city || (lang === 'ar' ? 'الجزائر العاصمة' : 'Alger')}</p>
                                        </div>
                                        <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                                <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--primary)' }}>bloodtype</span>
                                                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tp.bloodType}</span>
                                            </div>
                                            <p style={{ fontSize: 14, fontWeight: 600 }}>{user.blood_type || tp.unknown}</p>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="footer" style={{ textAlign: 'center', marginTop: 32, padding: 16 }}>
                        <p>© 2026 TeleHealth. {t.auth.allRightsReserved}</p>
                    </div>
                </div>
            </main>
        </div>
    );
}
