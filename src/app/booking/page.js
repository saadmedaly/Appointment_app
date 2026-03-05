"use client";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";

function BookingContent() {
    const { lang } = useLanguage();
    const t = translations[lang];
    const tb = t.booking;

    const searchParams = useSearchParams();
    const router = useRouter();
    const doctorId = searchParams.get('doctor');

    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isBooking, setIsBooking] = useState(false);
    const [user, setUser] = useState(null);

    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedTime, setSelectedTime] = useState("10:00");

    useEffect(() => {
        const fetchDoctor = async () => {
            if (!doctorId) {
                setLoading(false);
                return;
            }

            const { data: { user: currentUser } } = await supabase.auth.getUser();
            if (currentUser) {
                const { data: userProfile } = await supabase.from('users').select('*').eq('id', currentUser.id).single();
                setUser(userProfile || { id: currentUser.id });
            }

            const { data, error } = await supabase
                .from('doctors')
                .select(`id, full_name, avatar_url, specialty, consultation_fee`)
                .eq('id', doctorId)
                .single();

            if (data) setDoctor(data);
            setLoading(false);
        };
        fetchDoctor();
    }, [doctorId]);

    const handleConfirmBooking = async () => {
        if (!user) {
            alert(tb.pleaseLoginToBook);
            router.push("/login");
            return;
        }

        setIsBooking(true);

        try {
            const res = await fetch('/api/stripe/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    doctorId: doctor.id,
                    patientId: user.id,
                    patientName: user.full_name || user.email || 'مريض',
                    amount: total,
                    doctorName: doctor.full_name,
                    appointmentTime: new Date(`${selectedDate}T${selectedTime}:00`).toISOString()
                })
            });

            const data = await res.json();
            if (data.url) {
                window.location.href = data.url;
            } else {
                alert((lang === 'ar' ? "خطأ: " : "Erreur: ") + (data.error || "Stripe Error"));
            }
        } catch (error) {
            console.error("Stripe Checkout Error:", error);
            alert(lang === 'ar' ? "حدث خطأ فني أثناء معالجة الدفع." : "Erreur technique lors du paiement.");
        } finally {
            setIsBooking(false);
        }
    };

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>{t.common.loading}</div>;
    if (!doctor) return <div style={{ padding: 40, textAlign: 'center' }}>{lang === 'ar' ? 'لم يتم العثور على الطبيب' : 'Médecin non trouvé'}</div>;

    const consultationFee = Number(doctor.consultation_fee) || 1500;
    const vat = consultationFee * 0.15;
    const total = consultationFee + vat;

    const timeSlots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "13:30", "14:00", "14:30", "15:00"];

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, textAlign: 'start' }}>
            <div style={{ flex: 2 }}>
                <div className="card" style={{ marginBottom: 24 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                        <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>calendar_month</span>
                        <h3 style={{ fontSize: 18, fontWeight: 700 }}>{tb.selectConsultationTime}</h3>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <div className="form-group">
                            <label className="form-label">{tb.consultationDate}</label>
                            <input
                                type="date"
                                className="form-input"
                                min={new Date().toISOString().split('T')[0]}
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">{tb.consultationTime}</label>
                            <select
                                className="form-select"
                                value={selectedTime}
                                onChange={(e) => setSelectedTime(e.target.value)}
                            >
                                {timeSlots.map(time => (
                                    <option key={time} value={time}>{time}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div style={{ marginTop: 24 }}>
                        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>{tb.availableTimes}</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            {timeSlots.map(time => (
                                <button
                                    key={time}
                                    onClick={() => setSelectedTime(time)}
                                    style={{
                                        padding: '8px 16px',
                                        borderRadius: 'var(--radius)',
                                        fontSize: 13,
                                        fontWeight: 600,
                                        border: `1px solid ${selectedTime === time ? 'var(--primary)' : 'var(--border-light)'}`,
                                        background: selectedTime === time ? 'var(--primary-light)' : 'white',
                                        color: selectedTime === time ? 'var(--primary)' : 'var(--text-secondary)',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    {time}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                        <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>payments</span>
                        <h3 style={{ fontSize: 18, fontWeight: 700 }}>{tb.paymentMethod}</h3>
                    </div>

                    <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
                        {['credit_card', 'phone_iphone', 'account_balance'].map((icon, i) => (
                            <div key={icon} style={{
                                flex: 1, padding: 16,
                                border: `2px solid ${i === 0 ? 'var(--primary)' : 'var(--border-light)'}`,
                                borderRadius: 'var(--radius)', textAlign: 'center', cursor: 'pointer',
                                background: i === 0 ? 'var(--primary-light)' : 'white'
                            }}>
                                <span className="material-symbols-outlined" style={{ fontSize: 24, color: i === 0 ? 'var(--primary)' : 'var(--text-muted)', marginBottom: 8 }}>{icon}</span>
                                <p style={{ fontSize: 13, fontWeight: 600, color: i === 0 ? 'var(--primary)' : 'var(--text-secondary)' }}>
                                    {i === 0 ? tb.creditCard : (i === 1 ? 'Mobile Pay' : 'Bank')}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div style={{ padding: '20px', background: 'var(--primary-light)', border: '1px dashed var(--primary)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 32, color: 'var(--primary)', marginBottom: 12 }}>verified_user</span>
                        <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--primary)', marginBottom: 8 }}>{tb.secureStripePayment}</p>
                        <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{tb.stripeRedirectNote}</p>
                    </div>
                </div>
            </div>

            <div style={{ flex: 1 }}>
                <div className="card" style={{ position: 'sticky', top: 24 }}>
                    <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20 }}>{tb.bookingSummary}</h3>

                    <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 24, padding: 16, background: 'var(--bg-light)', borderRadius: 'var(--radius)' }}>
                        <img src={doctor.avatar_url || '/images/doctor-male-1.png'} style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover' }} alt="Doctor" />
                        <div>
                            <h4 style={{ fontSize: 15, fontWeight: 700 }}>{doctor.full_name}</h4>
                            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{doctor.specialty || (lang === 'ar' ? 'طبيب' : 'Médecin')}</p>
                        </div>
                    </div>

                    <div style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: 16, marginBottom: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0' }}>
                            <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{lang === 'ar' ? 'التاريخ' : 'Date'}</span>
                            <span style={{ fontSize: 14, fontWeight: 700 }}>{selectedDate}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0' }}>
                            <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{lang === 'ar' ? 'الوقت' : 'Heure'}</span>
                            <span style={{ fontSize: 14, fontWeight: 700 }}>{selectedTime}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0' }}>
                            <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{lang === 'ar' ? 'النوع' : 'Type'}</span>
                            <span style={{ fontSize: 14, fontWeight: 700 }}>{t.patientAppointments.videoConsultation}</span>
                        </div>
                    </div>

                    <div style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: 16, marginBottom: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                            <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{t.doctorProfile.consultationFee}</span>
                            <span style={{ fontSize: 14 }}>{consultationFee.toFixed(2)} {lang === 'ar' ? 'أوقية' : 'MRU'}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                            <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{tb.vat} (15%)</span>
                            <span style={{ fontSize: 14 }}>{vat.toFixed(2)} {lang === 'ar' ? 'أوقية' : 'MRU'}</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24, padding: '8px 0' }}>
                        <span style={{ fontSize: 16, fontWeight: 800 }}>{tb.total}</span>
                        <span style={{ fontSize: 22, fontWeight: 900, color: 'var(--primary)' }}>{total.toFixed(2)} {lang === 'ar' ? 'أوقية' : 'MRU'}</span>
                    </div>

                    <button className="btn btn-primary btn-lg" style={{ width: '100%', height: 54 }} onClick={handleConfirmBooking} disabled={isBooking}>
                        <span className="material-symbols-outlined" style={{ fontSize: 20 }}>lock</span>
                        {isBooking ? tb.confirming : tb.confirmBooking}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function BookingPage() {
    const { lang } = useLanguage();
    const t = translations[lang];
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="app-layout">
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo"><h2>{lang === 'ar' ? 'كـلـيـنـيـك جـو' : 'ClinicGo'}</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/" className="nav-item"><span className="material-symbols-outlined">home</span>{t.auth.home}</Link>
                    <Link href="/doctors" className="nav-item"><span className="material-symbols-outlined">search</span>{lang === 'ar' ? 'الأطباء' : 'Médecins'}</Link>
                    <Link href="/appointments" className="nav-item"><span className="material-symbols-outlined">calendar_today</span>{t.common.appointments}</Link>
                    <Link href="/profile" className="nav-item"><span className="material-symbols-outlined">person</span>{t.common.profile}</Link>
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
                            <Link href="/doctors" style={{ color: 'var(--text-muted)' }}>{lang === 'ar' ? 'الأطباء' : 'Médecins'}</Link>
                            <span className="separator">/</span>
                            <span className="current" style={{ fontWeight: 600 }}>{t.booking.bookingTitle}</span>
                        </div>
                    </div>
                </div>
                <div className="page-container">
                    <Suspense fallback={<div style={{ padding: 40, textAlign: 'center' }}>{t.common.loading}...</div>}>
                        <BookingContent />
                    </Suspense>
                </div>
            </main>
        </div>
    );
}
