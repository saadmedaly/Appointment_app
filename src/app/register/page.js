"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function RegisterPage() {
    const { lang } = useLanguage();
    const t = translations[lang];
    const ta = t.auth;
    const tc = t.common;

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
                setError(ta.errorOccurred);
                return;
            }

            let tableName = 'users';
            if (role === 'doctor') tableName = 'doctors';

            const insertData = {
                id: userId,
                full_name: fullName,
                email: email,
                role: role
            };

            if (role === 'doctor') {
                insertData.specialty = lang === 'ar' ? 'عام' : 'Généraliste';
            }

            const { error: dbError } = await supabase.from(tableName).upsert([insertData]);

            if (dbError) {
                console.error("Database Insert Error:", dbError);
                setError(dbError.message);
                return;
            }

            setSuccess(true);
            setTimeout(() => {
                router.push("/login");
            }, 2000);

        } catch (err) {
            console.error("Registration fatal error:", err);
            setError(ta.errorOccurred);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
            <header style={{ background: 'var(--white)', borderBottom: '1px solid var(--border)', padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--primary)' }}>TeleHub</h2>
                <nav style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
                    <Link href="/" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>{ta.home}</Link>
                    <a href="#" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>{ta.services}</a>
                    <LanguageSwitcher />
                    <Link href="/login" className="btn btn-primary btn-sm">{ta.signIn}</Link>
                </nav>
            </header>

            <div style={{ maxWidth: 720, margin: '0 auto', padding: '48px 32px' }}>
                <div style={{ textAlign: 'center', marginBottom: 40 }}>
                    <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>{ta.createAccount}</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>{ta.joinNetwork}</p>
                </div>

                <div className="stepper" style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
                    <div className="step active" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="step-number" style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>1</div>
                        <span className="step-label" style={{ fontWeight: 600, fontSize: 14 }}>{ta.personalInfo}</span>
                    </div>
                </div>

                <form className="card" onSubmit={handleRegister} style={{ textAlign: 'start' }}>
                    {error && (
                        <div style={{ padding: '12px', background: '#fee2e2', color: '#dc2626', borderRadius: '4px', marginBottom: '16px', fontSize: '14px' }}>
                            {error}
                        </div>
                    )}
                    {success && (
                        <div style={{ padding: '12px', background: '#dcfce7', color: '#16a34a', borderRadius: '4px', marginBottom: '16px', fontSize: '14px' }}>
                            {ta.successRegister}
                        </div>
                    )}

                    <div style={{ marginBottom: 24 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>{ta.areYouDoctorOrPatient}</h3>
                        <div style={{ display: 'flex', gap: 16 }}>
                            <div onClick={() => setRole('patient')} style={{ flex: 1, padding: 20, border: role === 'patient' ? '2px solid var(--primary)' : '2px solid var(--border)', borderRadius: 'var(--radius)', background: role === 'patient' ? 'var(--primary-light)' : 'white', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s' }}>
                                <span className="material-symbols-outlined" style={{ fontSize: 32, color: role === 'patient' ? 'var(--primary)' : 'var(--text-secondary)', marginBottom: 8 }}>person</span>
                                <h4 style={{ fontSize: 14, fontWeight: 700, color: role === 'patient' ? 'var(--primary)' : 'inherit' }}>{tc.patient}</h4>
                                <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{ta.patientBenefit}</p>
                            </div>
                            <div onClick={() => setRole('doctor')} style={{ flex: 1, padding: 20, border: role === 'doctor' ? '2px solid var(--primary)' : '2px solid var(--border)', borderRadius: 'var(--radius)', background: role === 'doctor' ? 'var(--primary-light)' : 'white', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s' }}>
                                <span className="material-symbols-outlined" style={{ fontSize: 32, color: role === 'doctor' ? 'var(--primary)' : 'var(--text-secondary)', marginBottom: 8 }}>stethoscope</span>
                                <h4 style={{ fontSize: 14, fontWeight: 700, color: role === 'doctor' ? 'var(--primary)' : 'inherit' }}>{tc.doctor}</h4>
                                <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{ta.doctorBenefit}</p>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <div className="form-group">
                            <label className="form-label">{ta.firstName}</label>
                            <input className="form-input" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">{ta.lastName}</label>
                            <input className="form-input" type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
                        <div className="form-group">
                            <label className="form-label">{ta.emailAddress}</label>
                            <input className="form-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">{ta.phone}</label>
                            <input className="form-input" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
                        <div className="form-group">
                            <label className="form-label">{ta.password}</label>
                            <input className="form-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">{ta.gender}</label>
                            <select className="form-select" style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                                <option>{ta.select}</option>
                                <option>{ta.male}</option>
                                <option>{ta.female}</option>
                            </select>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32 }}>
                        <Link href="/login" className="btn btn-secondary">
                            {ta.back}
                        </Link>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? ta.pleaseWait : ta.register}
                        </button>
                    </div>
                </form>

                <div style={{ textAlign: 'center', marginTop: 40, color: 'var(--text-secondary)', fontSize: 13 }}>
                    <p>© 2026 TeleHealth. {ta.allRightsReserved}</p>
                </div>
            </div>
        </div>
    );
}
