"use client";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";

function DoctorProfileContent() {
    const { lang } = useLanguage();
    const t = translations[lang];
    const tp = t.doctorProfile;

    const searchParams = useSearchParams();
    const id = searchParams.get('id');

    const [doctor, setDoctor] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            if (!id) {
                setLoading(false);
                return;
            }

            const { data: docData, error: docError } = await supabase
                .from('doctors')
                .select('*')
                .eq('id', id)
                .single();

            if (docError) console.error("Profile Fetch Error:", docError);
            if (docData) setDoctor(docData);

            const { data: revData, error: revError } = await supabase
                .from('reviews')
                .select(`id, rating, comment, created_at`)
                .eq('doctor_id', id)
                .order('created_at', { ascending: false });

            if (revError) console.error("Reviews Fetch Error:", revError);
            if (revData) setReviews(revData);

            setLoading(false);
        };
        fetchProfile();
    }, [id]);

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>{t.common.loading}...</div>;
    if (!doctor) return <div style={{ padding: 40, textAlign: 'center' }}>{lang === 'ar' ? 'لم يتم العثور على الطبيب' : 'Médecin introuvable'}</div>;

    const specialty = doctor?.specialty || (lang === 'ar' ? "عام" : "Généraliste");
    const exp = doctor?.experience_years || 0;
    const bio = doctor?.bio || (lang === 'ar' ? "طبيب متخصص يسعى لتقديم أفضل رعاية طبية للمرضى." : "Médecin polyvalent dévoué au bien-être de ses patients.");
    const averageRating = reviews.length ? (reviews.reduce((a, b) => a + b.rating, 0) / reviews.length).toFixed(1) : "0.0";
    const price = doctor?.consultation_fee || 2000;

    return (
        <div className="doctor-profile-grid grid-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, textAlign: 'start' }}>
            {/* Left - Doctor Info */}
            <div style={{ flex: 2 }}>
                {/* Profile Header */}
                <div className="card" style={{ marginBottom: 24 }}>
                    <div style={{ display: 'flex', gap: 24, flexDirection: 'row' }}>
                        <img src={doctor.avatar_url || "/images/doctor-male-1.png"} alt={doctor.full_name} style={{ width: 100, height: 100, borderRadius: 'var(--radius)', objectFit: 'cover' }} />
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                <div>
                                    <h1 style={{ fontSize: 22, fontWeight: 800 }}>{doctor.full_name}</h1>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>{specialty} • {exp} {tp.yearsExp}</p>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>{doctor.clinic_name || (lang === 'ar' ? "عيادة الأمل" : "Clinique de l'Espoir")}</p>
                                </div>
                                <span className="badge" style={{ background: 'var(--success-light)', color: 'var(--success)', padding: '4px 12px', borderRadius: 20, fontSize: 12 }}>{tp.availableForWork}</span>
                            </div>
                            <div style={{ display: 'flex', gap: 16, marginTop: 16 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <div className="star-rating" style={{ color: '#fbbf24', display: 'flex' }}>
                                        <span className="material-symbols-outlined" style={{ fontSize: 18 }}>star</span>
                                    </div>
                                    <span style={{ fontSize: 14, fontWeight: 600 }}>{averageRating}</span>
                                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>({reviews.length} {lang === 'ar' ? 'تقييم' : 'avis'})</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* About */}
                <div className="card" style={{ marginBottom: 24 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>{tp.aboutDoctor}</h3>
                    <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.8 }}>{bio}</p>
                </div>

                {/* Reviews */}
                <div className="card">
                    <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 0 16px 0', borderBottom: '1px solid var(--border-light)', marginBottom: 16 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 700 }}>{tp.patientReviews}</h3>
                        {reviews.length > 0 && <Link href={`/doctor-reviews?id=${doctor.id}`} style={{ color: 'var(--primary)', fontSize: 13 }}>{tp.viewAll}</Link>}
                    </div>
                    {reviews.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>{tp.noReviewsYet}</p>
                    ) : (
                        reviews.slice(0, 3).map((review, i) => {
                            const date = new Date(review.created_at).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'fr-FR');
                            return (
                                <div key={review.id} style={{ padding: '16px 0', borderBottom: i < 2 ? '1px solid var(--border-light)' : 'none' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <div className="avatar" style={{ background: 'var(--primary)', width: 36, height: 36, fontSize: 12, color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                P
                                            </div>
                                            <div>
                                                <p style={{ fontWeight: 600, fontSize: 13 }}>{lang === 'ar' ? 'مريض' : 'Patient'}</p>
                                                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{date}</p>
                                            </div>
                                        </div>
                                        <div className="star-rating" style={{ color: '#fbbf24', display: 'flex' }}>
                                            {[...Array(review.rating)].map((_, j) => <span key={j} className="material-symbols-outlined" style={{ fontSize: 14 }}>star</span>)}
                                        </div>
                                    </div>
                                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{review.comment}</p>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Right - Booking Section */}
            <div style={{ flex: 1 }}>
                <div className="card" style={{ position: 'sticky', top: 24 }}>
                    <div style={{ textAlign: 'center', marginBottom: 20 }}>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{tp.consultationFee}</p>
                        <p style={{ fontSize: 28, fontWeight: 800, color: 'var(--primary)' }}>{price} {lang === 'ar' ? 'أوقية' : 'MRU'}</p>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tp.videoSession}</p>
                    </div>

                    <div style={{ marginBottom: 20 }}>
                        <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>{tp.chooseDate}</h4>
                        <input type="date" className="form-input" style={{ width: '100%' }} />
                    </div>

                    <Link href={`/booking?doctor=${doctor.id}`} style={{ textDecoration: 'none' }}>
                        <button className="btn btn-primary btn-lg" style={{ width: '100%', padding: '12px 16px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>calendar_today</span>
                            {tp.bookAppointmentNow}
                        </button>
                    </Link>

                    <div style={{ marginTop: 24, padding: 16, background: 'var(--bg-light)', borderRadius: 'var(--radius)', border: '1px solid var(--border-light)' }}>
                        <h4 style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--primary)' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>videocam</span>{tp.remoteConsultation}
                        </h4>
                        <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{tp.secureVideoPlatform}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function DoctorProfile() {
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
                    <Link href="/" className="nav-item">
                        <span className="material-symbols-outlined">home</span>{t.auth.home}
                    </Link>
                    <Link href="/doctors" className="nav-item active">
                        <span className="material-symbols-outlined">search</span>{t.doctorSearch.viewProfile}
                    </Link>
                    <Link href="/appointments" className="nav-item">
                        <span className="material-symbols-outlined">calendar_today</span>{t.common.appointments}
                    </Link>
                    <Link href="/profile" className="nav-item">
                        <span className="material-symbols-outlined">person</span>{t.common.profile}
                    </Link>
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
                            <span className="current" style={{ fontWeight: 600 }}>{t.doctorProfile.profile}</span>
                        </div>
                    </div>
                </div>
                <div className="page-container">
                    <Suspense fallback={<div style={{ padding: 40, textAlign: 'center' }}>{t.common.loading}...</div>}>
                        <DoctorProfileContent />
                    </Suspense>
                </div>
            </main>
        </div>
    );
}
