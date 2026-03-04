"use client";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

function VideoRoomContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const aptId = searchParams.get('id');

    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [partner, setPartner] = useState(null);
    const [notes, setNotes] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const prepareRoom = async () => {
            if (!aptId) {
                setLoading(false);
                return;
            }

            const { data: { user: currentUser } } = await supabase.auth.getUser();
            if (!currentUser) {
                router.push('/login');
                return;
            }

            let profile = null;
            let role = 'patient';

            const { data: patData } = await supabase.from('users').select('*').eq('id', currentUser.id).single();
            if (patData) {
                profile = patData;
                role = 'patient';
            } else {
                const { data: docData } = await supabase.from('doctors').select('*').eq('id', currentUser.id).single();
                if (docData) {
                    profile = docData;
                    role = 'doctor';
                }
            }

            if (profile) setUser({ ...profile, role });

            // Fetch appointment to know who is who
            const { data: aptData } = await supabase
                .from('appointments')
                .select(`
                    id, patient_id, doctor_id,
                    patients:patient_id(id, full_name, avatar_url),
                    doctors:doctor_id(id, specialty, full_name, avatar_url)
                `)
                .eq('id', aptId)
                .single();

            if (aptData) {
                if (role === 'doctor') {
                    // I'm doctor, partner is patient
                    const patInfo = aptData.patients;
                    setPartner({
                        id: aptData.patient_id,
                        name: patInfo?.full_name || "مريض",
                        avatar: patInfo?.avatar_url,
                        role: 'مريض'
                    });
                } else {
                    // I'm patient, partner is doctor
                    const docInfo = aptData.doctors;
                    setPartner({
                        id: aptData.doctor_id,
                        name: docInfo?.full_name || "طبيب",
                        avatar: docInfo?.avatar_url,
                        role: docInfo?.specialty || "عام"
                    });
                }
            }
            setLoading(false);
        };
        prepareRoom();
    }, [aptId, router]);

    const handleSaveReport = async () => {
        if (!aptId || user?.role !== 'doctor') return;
        setSaving(true);
        // Save as medical report
        const { error } = await supabase.from('medical_reports').insert([{
            appointment_id: aptId,
            doctor_id: user.id,
            patient_id: partner.id,
            diagnosis: 'استشارة فيديو',
            prescription: notes,
            lab_requirements: 'لا يوجد'
        }]);
        setSaving(false);
        if (!error) {
            alert('تم حفظ الروشتة/التقرير بنجاح');
            setNotes("");
        } else {
            console.error(error);
            alert('خطأ في الحفظ');
        }
    };

    if (loading) return <div style={{ background: '#111827', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>جاري تجهيز الغرفة...</div>;
    if (!partner) return <div style={{ background: '#111827', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>موعد غير صالح.</div>;

    return (
        <div className="video-room" style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#111827' }}>
            <div className="video-header" style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #374151' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <h3 style={{ color: 'white', margin: 0 }}>كلينيك جو - اتصال آمن</h3>
                    <span style={{ fontSize: 12, color: '#9ca3af', padding: '4px 10px', background: 'rgba(255,255,255,0.1)', borderRadius: 20 }}>مكالمة مشفرة</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ef4444' }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444', animation: 'pulse 2s infinite' }}></div>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>تدفق مباشر</span>
                    </div>
                </div>
            </div>

            <div className="video-main" style={{ flex: 1, display: 'flex', padding: 20, gap: 20 }}>
                {/* Main Video (Partner) */}
                <div className="video-feed" style={{ flex: 1, background: '#1f2937', borderRadius: 'var(--radius)', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    <div style={{ textAlign: 'center' }}>
                        {partner.avatar ? (
                            <img src={partner.avatar} style={{ width: 120, height: 120, borderRadius: '50%', objectFit: 'cover', margin: '0 auto 16px', border: '4px solid #374151' }} alt="Avatar" />
                        ) : (
                            <div className="avatar-xl" style={{ background: 'var(--primary)', color: 'white', margin: '0 auto 16px', width: 120, height: 120, fontSize: 40 }}>
                                {partner.name[0]}
                            </div>
                        )}
                        <p style={{ fontSize: 18, fontWeight: 700, color: 'white' }}>{partner.name}</p>
                        <p style={{ fontSize: 14, color: '#9ca3af' }}>{partner.role}</p>
                    </div>

                    {/* PiP (Self) */}
                    <div style={{ position: 'absolute', bottom: 20, left: 20, width: 220, height: 160, background: '#374151', borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid rgba(255,255,255,0.1)' }}>
                        <div style={{ textAlign: 'center' }}>
                            <div className="avatar" style={{ background: '#3b82f6', color: 'white', margin: '0 auto 8px', width: 50, height: 50, fontSize: 18 }}>
                                {user?.full_name[0] || "أ"}
                            </div>
                            <p style={{ fontSize: 13, color: 'white' }}>أنت ({user?.role === 'doctor' ? 'الطبيب' : 'المريض'})</p>
                        </div>
                    </div>
                </div>

                {/* Sidebar (If Doctor: Notes) */}
                {user?.role === 'doctor' && (
                    <div className="video-sidebar-panel" style={{ width: 340, display: 'flex', flexDirection: 'column', gap: 20 }}>
                        <div style={{ background: '#1f2937', borderRadius: 'var(--radius)', padding: 20, flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <h4 style={{ fontSize: 15, fontWeight: 700, color: 'white', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span className="material-symbols-outlined">edit_note</span>
                                كتابة روشتة / ملخص
                            </h4>
                            <textarea
                                style={{ flex: 1, width: '100%', padding: 16, background: '#374151', border: '1px solid #4b5563', borderRadius: 'var(--radius)', color: 'white', fontSize: 14, resize: 'none' }}
                                placeholder="اكتب التشخيص أو الأدوية الموصوفة هنا..."
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                            ></textarea>
                            <button className="btn btn-primary" style={{ marginTop: 16, width: '100%' }} onClick={handleSaveReport} disabled={saving}>
                                {saving ? "جاري الحفظ..." : "حفظ وحفظ كملف طبي"}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div className="video-controls" style={{ padding: '20px', background: '#1f2937', display: 'flex', justifyContent: 'center', gap: 16, borderTop: '1px solid #374151' }}>
                <button className="btn" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', width: 56, height: 56, borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span className="material-symbols-outlined" style={{ fontSize: 24 }}>mic</span></button>
                <button className="btn" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', width: 56, height: 56, borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span className="material-symbols-outlined" style={{ fontSize: 24 }}>videocam</span></button>
                <Link href={user?.role === 'doctor' ? "/doctor-dashboard" : "/rating?appointment=" + aptId}>
                    <button className="btn" style={{ background: '#ef4444', color: 'white', width: 64, height: 56, borderRadius: 30, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 28 }}>call_end</span>
                    </button>
                </Link>
            </div>
        </div>
    );
}

export default function VideoConsultation() {
    return (
        <Suspense fallback={<div style={{ background: '#111827', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>جاري التحميل...</div>}>
            <VideoRoomContent />
        </Suspense>
    );
}
