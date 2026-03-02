"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function RegisterPage() {
    const router = useRouter();
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [role, setRole] = useState("patient");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const fullName = `${firstName} ${lastName}`.trim();

            // 1. Sign up directly using the client SDK
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName,
                        role: role
                    }
                }
            });

            if (authError) {
                console.error("Auth Error:", authError);
                setError(authError.message);
                return;
            }

            const userId = authData.user?.id;
            if (!userId) {
                setError("حدث خطأ أثناء إنشاء الحساب");
                return;
            }

            // 2. Insert into the correct table based on role
            let tableName = 'users';
            if (role === 'doctor') tableName = 'doctors';
            if (role === 'admin') tableName = 'admins';

            const insertData = {
                id: userId,
                full_name: fullName,
                email: email,
                role: role
            };

            // Add specialty for doctors
            if (role === 'doctor') {
                insertData.specialty = 'عام';
            }

            const { error: dbError } = await supabase.from(tableName).upsert([insertData]);

            if (dbError) {
                console.error("Database Insert Error:", dbError);
                setError(`تم تفعيل الحساب ولكن فشل حفظ البيانات التكميلية: ${dbError.message}`);
                return;
            }

            setSuccess(true);
            setTimeout(() => {
                router.push("/login");
            }, 2000);

        } catch (err) {
            console.error("Registration fatal error:", err);
            setError("حدث خطأ غير متوقع");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
            {/* Header */}
            <header style={{ background: 'var(--white)', borderBottom: '1px solid var(--border)', padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--primary)' }}>تصل بالصحة (TeleHealth)</h2>
                <nav style={{ display: 'flex', gap: 24 }}>
                    <Link href="/" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>الرئيسية</Link>
                    <a href="#" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>خدماتنا</a>
                    <a href="#" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>من نحن</a>
                    <Link href="/login" className="btn btn-primary btn-sm">تسجيل الدخول</Link>
                </nav>
            </header>

            <div style={{ maxWidth: 720, margin: '0 auto', padding: '48px 32px' }}>
                <div style={{ textAlign: 'center', marginBottom: 40 }}>
                    <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>إنشاء حساب جديد</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>انضم إلى شبكة الرعاية الصحية المتقدمة لدينا اليوم.</p>
                </div>

                {/* Stepper */}
                <div className="stepper">
                    <div className="step active">
                        <div className="step-number">1</div>
                        <span className="step-label">المعلومات الشخصية</span>
                    </div>
                </div>

                <form className="card" onSubmit={handleRegister}>
                    {error && (
                        <div style={{ padding: '12px', background: '#fee2e2', color: '#dc2626', borderRadius: '4px', marginBottom: '16px', fontSize: '14px' }}>
                            {error}
                        </div>
                    )}
                    {success && (
                        <div style={{ padding: '12px', background: '#dcfce7', color: '#16a34a', borderRadius: '4px', marginBottom: '16px', fontSize: '14px' }}>
                            تم إنشاء الحساب بنجاح! يتم توجيهك لصفحة الدخول...
                        </div>
                    )}

                    {/* Role Selection */}
                    <div style={{ marginBottom: 24 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>هل أنت مريض أم طبيب؟</h3>
                        <div style={{ display: 'flex', gap: 16 }}>
                            <div onClick={() => setRole('patient')} style={{ flex: 1, padding: 20, border: role === 'patient' ? '2px solid var(--primary)' : '2px solid var(--border)', borderRadius: 'var(--radius)', background: role === 'patient' ? 'var(--primary-light)' : 'white', textAlign: 'center', cursor: 'pointer' }}>
                                <span className="material-symbols-outlined" style={{ fontSize: 32, color: role === 'patient' ? 'var(--primary)' : 'var(--text-secondary)', marginBottom: 8 }}>person</span>
                                <h4 style={{ fontSize: 14, fontWeight: 700, color: role === 'patient' ? 'var(--primary)' : 'inherit' }}>مريض</h4>
                                <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>ابحث واحجز مواعيد</p>
                            </div>
                            <div onClick={() => setRole('doctor')} style={{ flex: 1, padding: 20, border: role === 'doctor' ? '2px solid var(--primary)' : '2px solid var(--border)', borderRadius: 'var(--radius)', background: role === 'doctor' ? 'var(--primary-light)' : 'white', textAlign: 'center', cursor: 'pointer' }}>
                                <span className="material-symbols-outlined" style={{ fontSize: 32, color: role === 'doctor' ? 'var(--primary)' : 'var(--text-secondary)', marginBottom: 8 }}>stethoscope</span>
                                <h4 style={{ fontSize: 14, fontWeight: 700, color: role === 'doctor' ? 'var(--primary)' : 'inherit' }}>طبيب</h4>
                                <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>قدم استشاراتك</p>
                            </div>
                            <div onClick={() => setRole('admin')} style={{ flex: 1, padding: 20, border: role === 'admin' ? '2px solid var(--primary)' : '2px solid var(--border)', borderRadius: 'var(--radius)', background: role === 'admin' ? 'var(--primary-light)' : 'white', textAlign: 'center', cursor: 'pointer' }}>
                                <span className="material-symbols-outlined" style={{ fontSize: 32, color: role === 'admin' ? 'var(--primary)' : 'var(--text-secondary)', marginBottom: 8 }}>admin_panel_settings</span>
                                <h4 style={{ fontSize: 14, fontWeight: 700, color: role === 'admin' ? 'var(--primary)' : 'inherit' }}>مسؤول</h4>
                                <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>إدارة النظام</p>
                            </div>
                        </div>
                    </div>

                    {/* Form Fields */}
                    <div className="grid-2">
                        <div className="form-group">
                            <label className="form-label">الاسم الأول</label>
                            <input className="form-input" type="text" placeholder="أدخل اسمك الأول" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">اسم العائلة</label>
                            <input className="form-input" type="text" placeholder="أدخل اسم العائلة" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                        </div>
                    </div>
                    <div className="grid-2">
                        <div className="form-group">
                            <label className="form-label">البريد الإلكتروني</label>
                            <input className="form-input" type="email" placeholder="name@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">رقم الهاتف</label>
                            <input className="form-input" type="tel" placeholder="+222 XX XX XX XX" value={phone} onChange={(e) => setPhone(e.target.value)} />
                        </div>
                    </div>
                    <div className="grid-2">
                        <div className="form-group">
                            <label className="form-label">كلمة المرور</label>
                            <input className="form-input" type="password" placeholder="******" value={password} onChange={(e) => setPassword(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">الجنس</label>
                            <select className="form-select">
                                <option>اختر</option>
                                <option>ذكر</option>
                                <option>أنثى</option>
                            </select>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
                        <Link href="/login" className="btn btn-secondary">
                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_forward</span>
                            العودة
                        </Link>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'انتظر...' : 'إنشاء الحساب'}
                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_back</span>
                        </button>
                    </div>
                </form>

                <div className="footer" style={{ justifyContent: 'center', marginTop: 40, background: 'transparent', border: 'none' }}>
                    <p>© 2026 تيلي هيلث موريتانيا. جميع الحقوق محفوظة.</p>
                </div>
            </div>
        </div>
    );
}
