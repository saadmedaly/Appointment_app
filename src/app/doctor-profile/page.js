"use client";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

function DoctorProfileContent() {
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

            // Fetch Doctor
            const { data: docData, error: docError } = await supabase
                .from('doctors')
                .select('*')
                .eq('id', id)
                .single();

            if (docError) {
                console.error("Profile Fetch Error:", docError);
            }

            if (docData) setDoctor(docData);

            // Fetch Reviews (Safe version)
            const { data: revData, error: revError } = await supabase
                .from('reviews')
                .select(`id, rating, comment, created_at`) // Simpler select first
                .eq('doctor_id', id)
                .order('created_at', { ascending: false });

            if (revError) {
                console.error("Reviews Fetch Error:", revError);
            }

            if (revData) {
                // Try to get user names for each review if data exists
                setReviews(revData);
            }

            setLoading(false);
        };
        fetchProfile();
    }, [id]);

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>;
    if (!doctor) return <div style={{ padding: 40, textAlign: 'center' }}>لم يتم العثور على الطبيب</div>;

    const specialty = doctor?.specialty || "عام";
    const exp = doctor?.experience_years || 0;
    const bio = doctor?.bio || "طبيب متخصص يسعى لتقديم أفضل رعاية طبية للمرضى.";
    const averageRating = reviews.length ? (reviews.reduce((a, b) => a + b.rating, 0) / reviews.length).toFixed(1) : "0.0";
    const price = doctor?.consultation_fee || 200;

    return (
        <div className="grid-2" style={{ gridTemplateColumns: '1fr 380px' }}>
            {/* Left - Doctor Info */}
            <div>
                {/* Profile Header */}
                <div className="card" style={{ marginBottom: 24 }}>
                    <div style={{ display: 'flex', gap: 24 }}>
                        <img src={doctor.avatar_url || "/images/doctor-male-1.png"} alt={doctor.full_name} style={{ width: 80, height: 80, borderRadius: 'var(--radius)', objectFit: 'cover' }} />
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                <div>
                                    <h1 style={{ fontSize: 22, fontWeight: 800 }}>{doctor.full_name}</h1>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>{specialty} • {exp} سنوات خبرة</p>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>{doctor.clinic_name || "عيادة الأمل"}</p>
                                </div>
                                <span className="badge badge-success" style={{ background: 'var(--success-light)', color: 'var(--success)' }}>متاح للعمل</span>
                            </div>
                            <div style={{ display: 'flex', gap: 16, marginTop: 16 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <div className="star-rating">
                                        {[1, 2, 3, 4, 5].map(s => <span key={s} className={`material-symbols-outlined ${s > Math.round(averageRating) ? 'empty' : ''}`}>star</span>)}
                                    </div>
                                    <span style={{ fontSize: 13, fontWeight: 600, marginLeft: 4 }}>{averageRating}</span>
                                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>({reviews.length} تقييم)</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* About */}
                <div className="card" style={{ marginBottom: 24 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>نبذة عن الطبيب</h3>
                    <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.8 }}>{bio}</p>
                </div>

                {/* Reviews */}
                <div className="card">
                    <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ fontSize: 16, fontWeight: 700 }}>آراء المرضى</h3>
                        {reviews.length > 0 && <Link href={`/doctor-reviews?id=${doctor.id}`} style={{ color: 'var(--primary)', fontSize: 13 }}>عرض الكل</Link>}
                    </div>
                    {reviews.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', fontSize: 13, padding: '16px 0' }}>لا توجد تقييمات بعد.</p>
                    ) : (
                        reviews.slice(0, 3).map((review) => {
                            const date = new Date(review.created_at).toLocaleDateString('ar-SA');
                            const userHasAvatar = !!review.users?.avatar_url;

                            return (
                                <div key={review.id} style={{ padding: '16px 0', borderBottom: '1px solid var(--border-light)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            {userHasAvatar ? (
                                                <img src={review.users.avatar_url} alt="Avatar" style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />
                                            ) : (
                                                <div className="avatar" style={{ background: 'var(--primary)', width: 36, height: 36, fontSize: 12, color: 'white' }}>
                                                    {review.users?.full_name?.charAt(0) || "م"}
                                                </div>
                                            )}
                                            <div>
                                                <p style={{ fontWeight: 600, fontSize: 13 }}>{review.users?.full_name || "مريض"}</p>
                                                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{date}</p>
                                            </div>
                                        </div>
                                        <div className="star-rating">
                                            {Array(5).fill(0).map((_, j) => (
                                                <span key={j} className={`material-symbols-outlined ${j >= review.rating ? 'empty' : ''}`}>star</span>
                                            ))}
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
            <div>
                <div className="card" style={{ position: 'sticky', top: 80 }}>
                    <div style={{ textAlign: 'center', marginBottom: 20 }}>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>رسوم الاستشارة</p>
                        <p style={{ fontSize: 28, fontWeight: 800, color: 'var(--primary)' }}>{price} أوقية</p>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>جلسة فيديو لمدة 30 دقيقة</p>
                    </div>

                    <div style={{ marginBottom: 20 }}>
                        <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>اختر التاريخ المناسب</h4>
                        <input type="date" className="form-input" />
                    </div>

                    <Link href={`/booking?doctor=${doctor.id}`}>
                        <button className="btn btn-primary btn-lg" style={{ width: '100%', padding: '12px 16px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>calendar_today</span>
                            احجز موعداً الآن
                        </button>
                    </Link>

                    <div style={{ marginTop: 24, padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                        <h4 style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>videocam</span>استشارة عن بُعد
                        </h4>
                        <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>يقدم هذا الطبيب الاستشارات عبر الفيديو باستخدام منصتنا الآمنة.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function DoctorProfile() {
    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="sidebar-logo"><h2>تلي هيلث</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/" className="nav-item"><span className="material-symbols-outlined">home</span>الرئيسية</Link>
                    <Link href="/doctors" className="nav-item active"><span className="material-symbols-outlined">search</span>البحث عن أطباء</Link>
                    <Link href="/appointments" className="nav-item"><span className="material-symbols-outlined">calendar_today</span>مواعيدي</Link>
                    <Link href="/medical-records" className="nav-item"><span className="material-symbols-outlined">description</span>السجلات الطبية</Link>
                    <Link href="/messages" className="nav-item"><span className="material-symbols-outlined">chat</span>الرسائل</Link>
                </nav>
            </aside>
            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <div className="breadcrumb">
                            <Link href="/">الرئيسية</Link>
                            <span className="separator">/</span>
                            <Link href="/doctors">الأطباء</Link>
                            <span className="separator">/</span>
                            <span className="current">الملف الشخصي</span>
                        </div>
                    </div>
                </div>
                <div className="page-container">
                    <Suspense fallback={<div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>}>
                        <DoctorProfileContent />
                    </Suspense>
                </div>
            </main>
        </div>
    );
}
