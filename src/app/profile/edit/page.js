"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function EditProfile() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({});
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user: authUser } } = await supabase.auth.getUser();
            if (!authUser) {
                router.push('/login');
                return;
            }

            // Fetch from users table first
            let { data: profile } = await supabase
                .from('users')
                .select('*')
                .eq('id', authUser.id)
                .single();

            let role = 'patient';

            if (!profile) {
                // Check doctors table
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
                const combined = { ...profile, role };
                setUser(combined);
                setFormData(combined);
            }
            setLoading(false);
        };

        fetchUser();
    }, [router]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const tableName = user.role === 'doctor' ? 'doctors' : 'users';

            // Prepare update data
            const updateData = { ...formData };
            delete updateData.role; // Don't try to update role as it's not in DB
            delete updateData.id;
            delete updateData.created_at;

            const { error } = await supabase
                .from(tableName)
                .update(updateData)
                .eq('id', user.id);

            if (error) {
                alert("حدث خطأ أثناء حفظ البيانات: " + error.message);
            } else {
                router.push('/profile');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>;

    return (
        <div className="app-layout">
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo"><h2>كلينيك جو</h2></div>
                <nav className="sidebar-nav">
                    <Link href={user?.role === 'doctor' ? '/doctor-dashboard' : '/'} className="nav-item">
                        <span className="material-symbols-outlined">home</span>الرئيسية
                    </Link>
                    <Link href="/appointments" className="nav-item">
                        <span className="material-symbols-outlined">calendar_today</span>مواعيدي
                    </Link>
                    <Link href="/profile" className="nav-item active">
                        <span className="material-symbols-outlined">person</span>الملف الشخصي
                    </Link>
                </nav>
            </aside>
            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
                            <span className="material-symbols-outlined">menu</span>
                        </button>
                        <div className="breadcrumb">
                            <Link href="/profile">الملف الشخصي</Link><span className="separator">/</span>
                            <span className="current">تعديل</span>
                        </div>
                    </div>
                </div>
                <div className="page-container">
                    <div style={{ maxWidth: 800, margin: '0 auto' }}>
                        <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>تعديل الملف الشخصي</h1>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>قم بتحديث معلوماتك الشخصية لضمان تواصل أفضل</p>

                        <div className="card" style={{ marginBottom: 24 }}>
                            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>person</span>
                                المعلومات الأساسية
                            </h3>
                            <div className="grid-2">
                                <div className="form-group">
                                    <label className="form-label">الاسم الكامل</label>
                                    <input
                                        name="full_name"
                                        className="form-input"
                                        value={formData.full_name || ''}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">رقم الهاتف</label>
                                    <input
                                        name="phone"
                                        className="form-input"
                                        type="tel"
                                        placeholder="+222 00 00 00 00"
                                        value={formData.phone || ''}
                                        onChange={handleChange}
                                    />
                                </div>
                                {user.role === 'doctor' ? (
                                    <>
                                        <div className="form-group">
                                            <label className="form-label">التخصص</label>
                                            <input
                                                name="specialty"
                                                className="form-input"
                                                value={formData.specialty || ''}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">سعر الكشف (أوقية)</label>
                                            <input
                                                name="consultation_fee"
                                                type="number"
                                                className="form-input"
                                                value={formData.consultation_fee || ''}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                            <label className="form-label">سنوات الخبرة</label>
                                            <input
                                                name="experience_years"
                                                type="number"
                                                className="form-input"
                                                value={formData.experience_years || ''}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                            <label className="form-label">النبذة التعريفية</label>
                                            <textarea
                                                name="bio"
                                                className="form-textarea"
                                                value={formData.bio || ''}
                                                onChange={handleChange}
                                                rows={4}
                                            ></textarea>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="form-group">
                                            <label className="form-label">المدينة</label>
                                            <select
                                                name="city"
                                                className="form-select"
                                                value={formData.city || ''}
                                                onChange={handleChange}
                                            >
                                                <option value="">اختر المدينة</option>
                                                <option>نواكشوط</option>
                                                <option>نواذيبو</option>
                                                <option>روصو</option>
                                                <option>كيهيدي</option>
                                                <option>كيفه</option>
                                                <option>أطار</option>
                                                <option>زويرات</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">فصيلة الدم</label>
                                            <select
                                                name="blood_type"
                                                className="form-select"
                                                value={formData.blood_type || ''}
                                                onChange={handleChange}
                                            >
                                                <option value="">اختر</option>
                                                <option>A+</option><option>A-</option><option>B+</option><option>B-</option>
                                                <option>AB+</option><option>AB-</option><option>O+</option><option>O-</option>
                                            </select>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                            <Link href="/profile" className="btn btn-secondary">إلغاء</Link>
                            <button
                                onClick={handleSave}
                                className="btn btn-primary btn-lg"
                                disabled={saving}
                                style={{ minWidth: 140 }}
                            >
                                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>save</span>
                                {saving ? 'جاري الحفظ...' : 'حفظ التعديلات'}
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
