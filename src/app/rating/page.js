"use client";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

function RatingContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const aptId = searchParams.get('appointment');

    const [doctor, setDoctor] = useState(null);
    const [patient, setPatient] = useState(null);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const fetchApt = async () => {
            if (!aptId) {
                setLoading(false);
                return;
            }

            const { data: aptData } = await supabase
                .from('appointments')
                .select(`
                    doctor_id, patient_id, status,
                    doctors:doctor_id(specialty, full_name, avatar_url)
                `)
                .eq('id', aptId)
                .single();

            if (aptData) {
                setDoctor({
                    id: aptData.doctor_id,
                    info: Array.isArray(aptData.doctors) ? aptData.doctors[0] : aptData.doctors
                });
                setPatient(aptData.patient_id);

                // Auto update status to completed if not already!
                if (aptData.status !== 'completed' && aptData.status !== 'cancelled') {
                    await supabase.from('appointments').update({ status: 'completed' }).eq('id', aptId);
                }
            }
            setLoading(false);
        };
        fetchApt();
    }, [aptId]);

    const handleSubmit = async () => {
        if (rating === 0) {
            alert('يرجى تحديد النجوم للتقييم');
            return;
        }
        setSubmitting(true);
        const { error } = await supabase.from('reviews').insert([{
            appointment_id: aptId,
            doctor_id: doctor.id,
            patient_id: patient,
            rating: rating,
            comment: comment
        }]);

        setSubmitting(false);

        if (!error) {
            setSuccess(true);
            setTimeout(() => {
                router.push('/appointments');
            }, 2000);
        } else {
            console.error(error);
            alert("حدث خطأ أثناء حفظ التقييم.");
        }
    };

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>;
    if (!doctor) return <div style={{ padding: 40, textAlign: 'center' }}>لم يتم العثور على الموعد.</div>;
    if (success) return <div style={{ padding: 60, textAlign: 'center' }}><h3>تم إرسال التقييم بنجاح! شكراً لك.</h3><p style={{ color: 'var(--text-muted)' }}>جاري التوجيه...</p></div>

    const docName = doctor?.info?.full_name || "طبيب";
    const docSpecialty = doctor?.info?.specialty || "عام";
    const avatar = doctor?.info?.avatar_url;

    return (
        <div className="page-container">
            <div style={{ maxWidth: 640, margin: '0 auto' }}>
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>كيف كانت استشارتك؟</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>رأيك يساعدنا على تحسين خدماتنا وتقديم رعاية أفضل</p>
                </div>

                {/* Doctor Rating */}
                <div className="card" style={{ marginBottom: 24 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>تقييم الطبيب</h3>
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 24, padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                        {avatar ? (
                            <img src={avatar} style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover' }} alt="Doctor" />
                        ) : (
                            <div className="avatar" style={{ background: 'var(--primary)', color: 'white', width: 56, height: 56, fontSize: 18 }}>
                                {docName[0]}
                            </div>
                        )}
                        <div>
                            <h4 style={{ fontSize: 15, fontWeight: 700 }}>{docName}</h4>
                            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{docSpecialty}</p>
                        </div>
                    </div>

                    <div style={{ marginBottom: 16, textAlign: 'center' }}>
                        <p style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>ما هو تقييمك العام للطبيب؟</p>
                        <div className="star-rating" style={{ justifyContent: 'center' }}>
                            {[1, 2, 3, 4, 5].map(s => (
                                <span
                                    key={s}
                                    onClick={() => setRating(s)}
                                    className={`material-symbols-outlined ${s > rating ? 'empty' : ''}`}
                                    style={{ fontSize: 36, cursor: 'pointer', color: s <= rating ? '#fbbf24' : 'var(--text-muted)' }}
                                >
                                    star
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="form-group" style={{ marginTop: 24 }}>
                        <label className="form-label">اكتب رأيك أو تجربتك (اختياري)</label>
                        <textarea
                            className="form-input"
                            style={{ minHeight: 100, resize: 'vertical' }}
                            placeholder="شاركنا رأيك في الاستشارة لمساعدة المرضى الآخرين..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                        />
                    </div>
                </div>

                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                    <Link href="/appointments" className="btn btn-secondary">تخطي</Link>
                    <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
                        <span className="material-symbols-outlined" style={{ fontSize: 18 }}>send</span>
                        {submitting ? "جاري الإرسال" : "تأكيد التقييم"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function RatingPage() {
    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="sidebar-logo"><h2>كلينيك جو</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/" className="nav-item"><span className="material-symbols-outlined">home</span>الرئيسية</Link>
                    <Link href="/appointments" className="nav-item"><span className="material-symbols-outlined">calendar_today</span>المواعيد</Link>
                    <Link href="/medical-records" className="nav-item"><span className="material-symbols-outlined">description</span>السجلات الطبية</Link>
                </nav>
            </aside>
            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left"><h1>التقييم</h1></div>
                </div>
                <Suspense fallback={<div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>}>
                    <RatingContent />
                </Suspense>
            </main>
        </div>
    );
}
