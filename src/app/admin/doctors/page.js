"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function AdminDoctors() {
    const { lang } = useLanguage();
    const t = translations[lang];
    const ta = t.admin;
    const tc = t.common;

    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingDoctor, setEditingDoctor] = useState(null);
    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        specialty: "",
        consultation_fee: "",
        bio: ""
    });
    const router = useRouter();

    useEffect(() => {
        const fetchDoctors = async () => {
            setLoading(true);
            const { data } = await supabase.from('doctors').select('*').order('created_at', { ascending: false });
            if (data) setDoctors(data);
            setLoading(false);
        };
        fetchDoctors();
    }, []);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    const handleEdit = (doc) => {
        setEditingDoctor(doc);
        setFormData({
            full_name: doc.full_name,
            email: doc.email,
            specialty: doc.specialty,
            consultation_fee: doc.consultation_fee,
            bio: doc.bio || ""
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        if (editingDoctor) {
            const { error } = await supabase
                .from('doctors')
                .update(formData)
                .eq('id', editingDoctor.id);

            if (error) alert(error.message);
            else {
                setDoctors(doctors.map(d => d.id === editingDoctor.id ? { ...d, ...formData } : d));
                setIsModalOpen(false);
                setEditingDoctor(null);
            }
        } else {
            // Logic for adding new doctor via API would go here
            alert(lang === 'ar' ? "إضافة طبيب جديد تتم عبر صفحة إنشاء حساب" : "L'ajout d'un nouveau médecin se fait via la page d'inscription");
        }
        setLoading(false);
    };

    const filteredDoctors = doctors.filter(d =>
        d.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.specialty.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading && doctors.length === 0) return <div style={{ padding: 40, textAlign: 'center' }}>{tc.loading}</div>;

    return (
        <div className="app-layout">
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo">
                    <h2>{ta.platformManager}</h2>
                    <span>{ta.medicalControlPanel}</span>
                </div>
                <nav className="sidebar-nav">
                    <Link href="/admin" className="nav-item">
                        <span className="material-symbols-outlined">dashboard</span>
                        {ta.dashboard}
                    </Link>
                    <Link href="/admin/users" className="nav-item">
                        <span className="material-symbols-outlined">group</span>
                        {ta.users}
                    </Link>
                    <Link href="/admin/doctors" className="nav-item active">
                        <span className="material-symbols-outlined">stethoscope</span>
                        {ta.doctors}
                    </Link>
                    <Link href="/admin/appointments" className="nav-item">
                        <span className="material-symbols-outlined">event</span>
                        {ta.appointments}
                    </Link>
                    <Link href="/admin/revenue" className="nav-item">
                        <span className="material-symbols-outlined">payments</span>
                        {ta.payments}
                    </Link>
                </nav>
                <div className="sidebar-nav" style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                    <button onClick={handleLogout} className="nav-item" style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: lang === 'ar' ? 'right' : 'left' }}>
                        <span className="material-symbols-outlined">logout</span>
                        {tc.logout}
                    </button>
                </div>
            </aside>

            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
                            <span className="material-symbols-outlined">menu</span>
                        </button>
                        <h1>{ta.doctors}</h1>
                    </div>
                    <div className="topbar-search">
                        <span className="material-symbols-outlined">search</span>
                        <input
                            type="text"
                            placeholder={lang === 'ar' ? "ابحث عن طبيب..." : "Rechercher un médecin..."}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="topbar-right">
                        <LanguageSwitcher />
                        <button className="btn btn-primary" onClick={() => { setEditingDoctor(null); setFormData({ full_name: "", email: "", specialty: "", consultation_fee: "", bio: "" }); setIsModalOpen(true); }}>
                            <span className="material-symbols-outlined">add</span>
                            {lang === 'ar' ? "إضافة طبيب" : "Ajouter un médecin"}
                        </button>
                    </div>
                </div>

                <div className="page-container" style={{ textAlign: 'start' }}>
                    <div className="card">
                        <div className="table-responsive">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>{lang === 'ar' ? 'الطبيب' : 'Médecin'}</th>
                                        <th>{lang === 'ar' ? 'التخصص' : 'Spécialité'}</th>
                                        <th>{lang === 'ar' ? 'سعر الكشف' : 'Prix consultation'}</th>
                                        <th>{lang === 'ar' ? 'الحالة' : 'Statut'}</th>
                                        <th>{lang === 'ar' ? 'الإجراءات' : 'Actions'}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredDoctors.map(doc => (
                                        <tr key={doc.id}>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                    <img src={doc.avatar_url || "/images/doctor-male-1.png"} alt="" className="avatar" style={{ width: 32, height: 32, objectFit: 'cover' }} />
                                                    <div style={{ textAlign: 'start' }}>
                                                        <p style={{ fontWeight: 600 }}>{doc.full_name}</p>
                                                        <p style={{ fontSize: 11, color: "var(--text-secondary)" }}>{doc.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>{doc.specialty}</td>
                                            <td>{doc.consultation_fee} {lang === 'ar' ? 'أوقية' : 'MRU'}</td>
                                            <td>
                                                <span className="badge" style={{ background: 'var(--success-light)', color: 'var(--success)' }}>
                                                    {lang === 'ar' ? 'نشط' : 'Actif'}
                                                </span>
                                            </td>
                                            <td>
                                                <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(doc)}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>edit</span>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>

            {/* Edit Modal */}
            {isModalOpen && (
                <div className="modal-backdrop">
                    <div className="modal-content" style={{ maxWidth: 500, width: '90%' }}>
                        <h2>{editingDoctor ? (lang === 'ar' ? "تعديل بيانات الطبيب" : "Modifier le médecin") : (lang === 'ar' ? "إضافة طبيب جديد" : "Ajouter un médecin")}</h2>
                        <form onSubmit={handleSubmit} style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <div className="form-group">
                                <label>{lang === 'ar' ? 'الاسم الكامل' : 'Nom complet'}</label>
                                <input type="text" value={formData.full_name} onChange={e => setFormData({ ...formData, full_name: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>{lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}</label>
                                <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>{lang === 'ar' ? 'التخصص' : 'Spécialité'}</label>
                                <input type="text" value={formData.specialty} onChange={e => setFormData({ ...formData, specialty: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>{lang === 'ar' ? 'سعر الكشف (أوقية)' : 'Prix consultation (DA)'}</label>
                                <input type="number" value={formData.consultation_fee} onChange={e => setFormData({ ...formData, consultation_fee: e.target.value })} required />
                            </div>
                            <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{tc.save}</button>
                                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setIsModalOpen(false)}>{tc.cancel}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
