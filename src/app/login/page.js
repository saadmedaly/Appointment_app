"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("patient");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            // 1. Sign in directly on client to save session
            const { data, error: authError } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (authError) {
                console.error("Login Error:", authError);
                setError(authError.message === "Invalid login credentials" ? "البريد الإلكتروني أو كلمة المرور غير صحيحة" : authError.message);
                return;
            }

            if (data.user) {
                console.log("Login Successful:", data.user);

                // 2. Detect role from metadata (set during registration)
                const userRole = data.user.user_metadata?.role || 'patient';

                // 3. Redirect based on role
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
            setError("حدث خطأ ما، يرجى المحاولة لاحقاً");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            {/* Left Panel */}
            <div className="login-left" style={{ direction: 'ltr' }}>
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>TeleMed</h1>
                    <div style={{ width: 40, height: 4, background: 'rgba(255,255,255,0.4)', borderRadius: 2, marginBottom: 40 }}></div>
                    <h1>Care anywhere,<br />anytime.</h1>
                    <p style={{ marginTop: 16 }}>
                        Join thousands of healthcare professionals and patients in a seamless digital experience. Access world-class medical consultation from your home.
                    </p>
                    <div style={{ display: 'flex', gap: 32, marginTop: 48 }}>
                        <div>
                            <p style={{ fontSize: 32, fontWeight: 800 }}>5,000+</p>
                            <p style={{ fontSize: 13, opacity: 0.7 }}>Doctors</p>
                        </div>
                        <div>
                            <p style={{ fontSize: 32, fontWeight: 800 }}>50,000+</p>
                            <p style={{ fontSize: 13, opacity: 0.7 }}>Patients</p>
                        </div>
                        <div>
                            <p style={{ fontSize: 32, fontWeight: 800 }}>98%</p>
                            <p style={{ fontSize: 13, opacity: 0.7 }}>Satisfaction</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Panel */}
            <div className="login-right" style={{ position: 'relative' }}>
                <form className="login-form" onSubmit={handleLogin}>
                    <h2>Welcome Back</h2>
                    <p className="subtitle">Please enter your details to sign in</p>

                    {error && (
                        <div style={{ padding: '12px', background: '#fee2e2', color: '#dc2626', borderRadius: '4px', marginBottom: '16px', fontSize: '14px' }}>
                            {error}
                        </div>
                    )}

                    {/* Role Selector */}
                    <div className="role-selector">
                        <div className={`role-btn ${role === 'patient' ? 'active' : ''}`} onClick={() => setRole('patient')}>
                            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>person</span>
                            Patient
                        </div>
                        <div className={`role-btn ${role === 'doctor' ? 'active' : ''}`} onClick={() => setRole('doctor')}>
                            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>stethoscope</span>
                            Doctor
                        </div>
                        <div className={`role-btn ${role === 'admin' ? 'active' : ''}`} onClick={() => setRole('admin')}>
                            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>admin_panel_settings</span>
                            Admin
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input className="form-input" type="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <div style={{ position: 'relative' }}>
                            <input className="form-input" type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                            <span className="material-symbols-outlined" style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 18, color: 'var(--text-muted)', cursor: 'pointer' }}>visibility_off</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
                            <input type="checkbox" /> Remember me
                        </label>
                        <a href="#" style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 600 }}>Forgot password?</a>
                    </div>

                    <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, margin: '24px 0' }}>
                        <div style={{ flex: 1, height: 1, background: 'var(--border)' }}></div>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Or continue with</span>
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
                        Don&apos;t have an account? <Link href="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign Up now</Link>
                    </p>
                </form>

                {/* Footer icons */}
                <div style={{ position: 'absolute', bottom: 24, display: 'flex', gap: 24 }}>
                    <button style={{ background: 'none', color: 'var(--text-muted)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4, border: 'none', cursor: 'pointer', fontFamily: 'Manrope' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>help</span> Help
                    </button>
                    <button style={{ background: 'none', color: 'var(--text-muted)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4, border: 'none', cursor: 'pointer', fontFamily: 'Manrope' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>language</span> Language
                    </button>
                    <button style={{ background: 'none', color: 'var(--text-muted)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4, border: 'none', cursor: 'pointer', fontFamily: 'Manrope' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>privacy_tip</span> Privacy
                    </button>
                </div>
            </div>
        </div>
    );
}
