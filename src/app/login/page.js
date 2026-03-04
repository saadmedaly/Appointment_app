"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function LoginPage() {
    const { lang } = useLanguage();
    const t = translations[lang];
    const ta = t.auth;
    const tc = t.common;

    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("patient");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const [stats, setStats] = useState({
        doctors: "...",
        patients: "...",
        satisfaction: "98"
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { count: doctorsCount } = await supabase
                    .from('doctors')
                    .select('*', { count: 'exact', head: true });

                const { count: patientsCount } = await supabase
                    .from('users')
                    .select('*', { count: 'exact', head: true });

                // For satisfaction, we can leave 98 or query actual reviews if available, defaulting to 98.
                setStats({
                    doctors: doctorsCount || 0,
                    patients: patientsCount || 0,
                    satisfaction: 98
                });
            } catch (err) {
                console.error("Error fetching stats:", err);
            }
        };

        fetchStats();
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const { data, error: authError } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (authError) {
                console.error("Login Error:", authError);
                setError(authError.message === "Invalid login credentials" ? ta.invalidCredentials : authError.message);
                return;
            }

            if (data.user) {
                const userRole = data.user.user_metadata?.role || 'patient';
                if (userRole === 'doctor') {
                    router.push("/doctor-dashboard");
                } else if (userRole === 'admin') {
                    router.push("/admin");
                } else {
                    router.push("/");
                }
            }
        } catch (err) {
            console.error("Submission error:", err);
            setError(ta.errorOccurred);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-left">
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>{lang === 'ar' ? 'كـلـيـنـيـك جـو' : 'ClinicGo'}</h1>
                    <div style={{ width: 40, height: 4, background: 'rgba(255,255,255,0.4)', borderRadius: 2, marginBottom: 40 }}></div>
                    <h1>{ta.careAnywhere.split(',')[0]}<br />{ta.careAnywhere.split(',')[1]}</h1>
                    <p style={{ marginTop: 16 }}>{ta.joinThousands}</p>
                    <div style={{ display: 'flex', gap: 32, marginTop: 48 }}>
                        <div>
                            <p style={{ fontSize: 32, fontWeight: 800 }}>+{stats.doctors}</p>
                            <p style={{ fontSize: 13, opacity: 0.7 }}>{t.admin.doctors || (lang === 'ar' ? 'أطباء' : 'Doctors')}</p>
                        </div>
                        <div>
                            <p style={{ fontSize: 32, fontWeight: 800 }}>+{stats.patients}</p>
                            <p style={{ fontSize: 13, opacity: 0.7 }}>{lang === 'ar' ? 'مرضى' : 'Patients'}</p>
                        </div>
                        <div>
                            <p style={{ fontSize: 32, fontWeight: 800 }}>{stats.satisfaction}%</p>
                            <p style={{ fontSize: 13, opacity: 0.7 }}>{ta.satisfaction}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="login-right">
                <div style={{ position: 'absolute', top: 24, right: 24 }}>
                    <LanguageSwitcher />
                </div>

                <form className="login-form" onSubmit={handleLogin}>
                    <h2>{ta.welcomeBack}</h2>
                    <p className="subtitle">{ta.signInDetails}</p>

                    {error && (
                        <div style={{ padding: '12px', background: '#fee2e2', color: '#dc2626', borderRadius: '4px', marginBottom: '16px', fontSize: '14px' }}>
                            {error}
                        </div>
                    )}

                    <div className="role-selector">
                        <div className={`role-btn ${role === 'patient' ? 'active' : ''}`} onClick={() => setRole('patient')}>
                            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>person</span>
                            {tc.patient}
                        </div>
                        <div className={`role-btn ${role === 'doctor' ? 'active' : ''}`} onClick={() => setRole('doctor')}>
                            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>stethoscope</span>
                            {tc.doctor}
                        </div>
                        <div className={`role-btn ${role === 'admin' ? 'active' : ''}`} onClick={() => setRole('admin')}>
                            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>admin_panel_settings</span>
                            {tc.admin}
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">{ta.emailAddress}</label>
                        <input className="form-input" type="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>

                    <div className="form-group">
                        <label className="form-label">{ta.password}</label>
                        <div style={{ position: 'relative' }}>
                            <input className="form-input" type="password" placeholder={ta.enterPassword} value={password} onChange={(e) => setPassword(e.target.value)} required />
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
                            <input type="checkbox" /> {ta.rememberMe}
                        </label>
                        <a href="#" style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 600 }}>{ta.forgotPassword}</a>
                    </div>

                    <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
                        {loading ? ta.signingIn : ta.signIn}
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, margin: '24px 0' }}>
                        <div style={{ flex: 1, height: 1, background: 'var(--border)' }}></div>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{ta.orContinueWith}</span>
                        <div style={{ flex: 1, height: 1, background: 'var(--border)' }}></div>
                    </div>

                    <div style={{ display: 'flex', gap: 12 }}>
                        <button type="button" className="btn btn-secondary" style={{ flex: 1 }}>
                            <span style={{ fontSize: 18 }}>G</span> Google
                        </button>
                        <button type="button" className="btn btn-secondary" style={{ flex: 1 }}>
                            <span style={{ fontSize: 18 }}>f</span> Facebook
                        </button>
                    </div>

                    <p style={{ textAlign: 'center', marginTop: 24, fontSize: 13, color: 'var(--text-secondary)' }}>
                        {ta.noAccount} <Link href="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>{ta.signUpNow}</Link>
                    </p>
                </form>

                <div className="auth-footer" style={{ position: 'absolute', bottom: 24, display: 'flex', gap: 24 }}>
                    <button className="footer-link">
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>help</span> {tc.support}
                    </button>
                    <button className="footer-link">
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>privacy_tip</span> {tc.privacyPolicy}
                    </button>
                </div>
            </div>

            <style jsx>{`
                .footer-link {
                    background: none;
                    color: var(--text-muted);
                    fontSize: 13px;
                    display: flex;
                    alignItems: center;
                    gap: 4px;
                    border: none;
                    cursor: pointer;
                    fontFamily: 'Manrope';
                }
            `}</style>
        </div>
    );
}
