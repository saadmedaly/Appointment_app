"use client";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

function BookingContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const doctorId = searchParams.get('doctor');

    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isBooking, setIsBooking] = useState(false);
    const [user, setUser] = useState(null);

    // Date and time selection states
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedTime, setSelectedTime] = useState(() => {
        const now = new Date();
        const hour = now.getHours();
        // Default to next hour or 9 AM if it is late
        if (hour >= 16 || hour < 9) return "09:00";
        return `${String(hour + 1).padStart(2, '0')}:00`;
    });

    useEffect(() => {
        const fetchDoctor = async () => {
            if (!doctorId) {
                setLoading(false);
                return;
            }

            const { data: { user: currentUser } } = await supabase.auth.getUser();
            if (currentUser) {
                const { data: userProfile } = await supabase.from('users').select('*').eq('id', currentUser.id).single();
                if (userProfile) {
                    setUser(userProfile);
                } else {
                    setUser({ id: currentUser.id });
                }
            }

            const { data, error } = await supabase
                .from('doctors')
                .select(`id, full_name, avatar_url, specialty, consultation_fee`)
                .eq('id', doctorId)
                .single();

            if (data) {
                setDoctor(data);
            }
            setLoading(false);
        };
        fetchDoctor();
    }, [doctorId]);

    const handleConfirmBooking = async () => {
        if (!user) {
            alert("يرجى تسجيل الدخول أولاً لإتمام الحجز");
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
                    amount: total, // 230.00
                    doctorName: doctor.full_name,
                    appointmentTime: new Date(`${selectedDate}T${selectedTime}:00`).toISOString()
                })
            });

            const data = await res.json();
            if (data.url) {
                window.location.href = data.url;
            } else {
                alert("حدث خطأ أثناء الاتصال بـ Stripe: " + (data.error || "خطأ غير معروف"));
            }
        } catch (error) {
            console.error("Stripe Checkout Error:", error);
            alert("حدث خطأ فني أثناء معالجة الدفع.");
        } finally {
            setIsBooking(false);
        }
    };

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>;
    if (!doctor) return <div style={{ padding: 40, textAlign: 'center' }}>لم يتم العثور على الطبيب</div>;

    const consultationFee = doctor.consultation_fee || 120;
    const vat = consultationFee * 0.15;
    const total = consultationFee + vat;

    const timeSlots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "13:30", "14:00", "14:30", "15:00"];

    return (
        <div className="grid-2 booking-grid">
            <div>
                {/* Date and Time Selection */}
                <div className="card" style={{ marginBottom: 24 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                        <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>calendar_month</span>
                        <h3 style={{ fontSize: 16, fontWeight: 700 }}>اختر موعد الاستشارة</h3>
                    </div>

                    <div className="grid-2">
                        <div className="form-group">
                            <label className="form-label">تاريخ الموعد</label>
                            <input
                                type="date"
                                className="form-input"
                                min={new Date().toISOString().split('T')[0]}
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">وقت الموعد</label>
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

                    <div style={{ marginTop: 20 }}>
                        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>الأوقات المتاحة لهذا اليوم:</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            {timeSlots.map(time => (
                                <button
                                    key={time}
                                    onClick={() => setSelectedTime(time)}
                                    style={{
                                        padding: '8px 12px',
                                        borderRadius: 'var(--radius)',
                                        fontSize: 12,
                                        fontWeight: 600,
                                        border: `1px solid ${selectedTime === time ? 'var(--primary)' : 'var(--border)'}`,
                                        background: selectedTime === time ? 'var(--primary-light)' : 'white',
                                        color: selectedTime === time ? 'var(--primary)' : 'var(--text-secondary)',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {time}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Payment Method */}
                <div className="card" style={{ marginBottom: 24 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                        <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>payments</span>
                        <h3 style={{ fontSize: 16, fontWeight: 700 }}>طريقة الدفع</h3>
                    </div>

                    <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
                        {['بطاقة ائتمانية', 'Apple Pay', 'تحويل بنكي'].map((m, i) => (
                            <div key={m} style={{ flex: 1, padding: 16, border: `2px solid ${i === 0 ? 'var(--primary)' : 'var(--border)'}`, borderRadius: 'var(--radius)', textAlign: 'center', cursor: 'pointer', background: i === 0 ? 'var(--primary-light)' : 'white' }}>
                                <span className="material-symbols-outlined" style={{ fontSize: 24, color: i === 0 ? 'var(--primary)' : 'var(--text-secondary)', marginBottom: 4 }}>{['credit_card', 'phone_iphone', 'account_balance'][i]}</span>
                                <p style={{ fontSize: 12, fontWeight: 600, color: i === 0 ? 'var(--primary)' : 'var(--text-secondary)' }}>{m}</p>
                            </div>
                        ))}
                    </div>

                    <div style={{ padding: '20px', border: '1px dashed var(--primary)', borderRadius: 'var(--radius)', textAlign: 'center', background: 'var(--primary-light)' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 32, color: 'var(--primary)', marginBottom: 8 }}>verified_user</span>
                        <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--primary)', marginBottom: 4 }}>دفع آمن عبر Stripe</p>
                        <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>سيتم تحويلك إلى صفحة الدفع الآمنة لإتمام العملية بشكل مشفر وحماية بياناتك.</p>
                    </div>
                </div>
            </div>

            {/* Booking Summary */}
            <div>
                <div className="card" style={{ position: 'sticky', top: 80 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>ملخص الحجز</h3>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 20, padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                        <img src={doctor.avatar_url || '/images/doctor-male-1.png'} className="avatar" style={{ width: 48, height: 48, objectFit: 'cover' }} alt="Doctor" />
                        <div>
                            <h4 style={{ fontSize: 14, fontWeight: 700 }}>{doctor.full_name}</h4>
                            <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{doctor.specialty || "عام"}</p>
                        </div>
                    </div>

                    <div style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: 16, marginBottom: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>التاريخ</span>
                            <span style={{ fontSize: 13, fontWeight: 600 }}>{selectedDate}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>الوقت</span>
                            <span style={{ fontSize: 13, fontWeight: 600 }}>{selectedTime}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>النوع</span>
                            <span style={{ fontSize: 13, fontWeight: 600 }}>استشارة عبر الفيديو</span>
                        </div>
                    </div>

                    <div style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: 16, marginBottom: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>رسوم الاستشارة</span>
                            <span style={{ fontSize: 13 }}>{consultationFee.toFixed(2)} أوقية</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>ضريبة (15%)</span>
                            <span style={{ fontSize: 13 }}>{vat.toFixed(2)} أوقية</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
                        <span style={{ fontSize: 15, fontWeight: 700 }}>الإجمالي</span>
                        <span style={{ fontSize: 18, fontWeight: 800, color: 'var(--primary)' }}>{total.toFixed(2)} أوقية</span>
                    </div>

                    <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={handleConfirmBooking} disabled={isBooking}>
                        <span className="material-symbols-outlined" style={{ fontSize: 18 }}>lock</span>
                        {isBooking ? 'جاري التأكيد...' : 'تأكيد والحجز الآن'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function BookingPage() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="app-layout">
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo"><h2>تـلي هـيـلث</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/" className="nav-item"><span className="material-symbols-outlined">home</span>الرئيسية</Link>
                    <Link href="/doctors" className="nav-item"><span className="material-symbols-outlined">search</span>البحث عن أطباء</Link>
                    <Link href="/appointments" className="nav-item"><span className="material-symbols-outlined">calendar_today</span>مواعيدي</Link>
                    <Link href="/profile" className="nav-item"><span className="material-symbols-outlined">person</span>الملف الشخصي</Link>
                </nav>
            </aside>
            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
                            <span className="material-symbols-outlined">menu</span>
                        </button>
                        <div className="breadcrumb">
                            <Link href="/">الرئيسية</Link><span className="separator">/</span>
                            <Link href="/doctors">الأطباء</Link><span className="separator">/</span>
                            <span className="current">إتمام الحجز</span>
                        </div>
                    </div>
                </div>
                <div className="page-container">
                    <Suspense fallback={<div>جاري التحميل...</div>}>
                        <BookingContent />
                    </Suspense>
                </div>
            </main>
        </div>
    );
}
