"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user: authUser } } = await supabase.auth.getUser();
            if (!authUser) {
                router.push('/login');
                return;
            }

            // Check if user is a patient
            let { data: profile } = await supabase
                .from('users')
                .select('*')
                .eq('id', authUser.id)
                .single();

            let role = 'patient';

            if (!profile) {
                // Check if user is a doctor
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

    if (loading) return <div style={{ padding: 40, textAlign: 'center', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>جاري التحميل...</div>;

    if (!user) return <div style={{ padding: 40, textAlign: 'center' }}>حدث خطأ أثناء تحميل الملف الشخصي</div>;

    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="sidebar-logo"><h2>تـيـلي هـيـلث</h2></div>
                <nav className="sidebar-nav">
                    <Link href={user.role === 'doctor' ? '/doctor-dashboard' : '/'} className="nav-item">
                        <span className="material-symbols-outlined">dashboard</span>
                        لوحة التحكم
                    </Link>
                    <Link href="/appointments" className="nav-item">
                        <span className="material-symbols-outlined">calendar_today</span>
                        مواعيدي
                    </Link>
                    <Link href="/messages" className="nav-item">
                        <span className="material-symbols-outlined">chat</span>
                        الرسائل
                    </Link>
                    <Link href="/profile" className="nav-item active">
                        <span className="material-symbols-outlined">person</span>
                        الملف الشخصي
                    </Link>
                </nav>
                <div className="sidebar-nav" style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                    <button onClick={handleLogout} className="nav-item" style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'right' }}>
                        <span className="material-symbols-outlined">logout</span>
                        تسجيل الخروج
                    </button>
                </div>
            </aside>
            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left"><h1>ملفي الشخصي</h1></div>
                    <div className="topbar-right">
                        <Link href="/profile/edit" className="btn btn-primary btn-sm">
                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>edit</span>
                            تعديل الملف
                        </Link>
                    </div>
                </div>
                <div className="page-container">
                    <div className="grid-2" style={{ gridTemplateColumns: '300px 1fr' }}>
                        {/* Left Profile Card */}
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
                                    {user.role === 'doctor' ? 'طبيب' : 'مريض'}
                                </p>
                                <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border-light)' }}>
                                    <p style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                                        <span className="material-symbols-outlined" style={{ fontSize: 14 }}>email</span>
                                        {user.email}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Right Content */}
                        <div className="card">
                            <div className="card-header">
                                <h3>المعلومات الشخصية</h3>
                            </div>
                            <div className="grid-2">
                                <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                        <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--primary)' }}>person</span>
                                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>الاسم الكامل</span>
                                    </div>
                                    <p style={{ fontSize: 14, fontWeight: 600 }}>{user.full_name}</p>
                                </div>
                                <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                        <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--primary)' }}>phone</span>
                                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>رقم الهاتف</span>
                                    </div>
                                    <p style={{ fontSize: 14, fontWeight: 600 }}>{user.phone || 'غير مسجل'}</p>
                                </div>
                                {user.role === 'doctor' ? (
                                    <>
                                        <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                                <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--primary)' }}>medical_services</span>
                                                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>التخصص</span>
                                            </div>
                                            <p style={{ fontSize: 14, fontWeight: 600 }}>{user.specialty || 'طبيب عام'}</p>
                                        </div>
                                        <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                                <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--primary)' }}>payments</span>
                                                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>سعر الكشف</span>
                                            </div>
                                            <p style={{ fontSize: 14, fontWeight: 600 }}>{user.consultation_fee || 1500} أوقية</p>
                                        </div>
                                        <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)', gridColumn: 'span 2' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                                <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--primary)' }}>history_edu</span>
                                                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>النبذة التعريفية</span>
                                            </div>
                                            <p style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.6 }}>{user.bio || 'لم يتم إضافة نبذة بعد'}</p>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                                <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--primary)' }}>location_on</span>
                                                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>المدينة</span>
                                            </div>
                                            <p style={{ fontSize: 14, fontWeight: 600 }}>{user.city || 'نواكشوط'}</p>
                                        </div>
                                        <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                                <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--primary)' }}>bloodtype</span>
                                                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>فصيلة الدم</span>
                                            </div>
                                            <p style={{ fontSize: 14, fontWeight: 600 }}>{user.blood_type || 'غير معروف'}</p>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="footer">
                        <p>© 2024 تيلي هيلث. جميع الحقوق محفوظة.</p>
                    </div>
                </div>
            </main>
        </div>
    );
}
