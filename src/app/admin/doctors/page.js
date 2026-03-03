"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function AdminDoctors() {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [adminUser, setAdminUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");

    // Modal & Form State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingDoctor, setEditingDoctor] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        password: "", // only for new
        specialty: "عام",
        city: "",
        consultation_fee: 150,
        experience_years: 1,
        bio: ""
    });

    const router = useRouter();

    useEffect(() => {
        const fetchDoctors = async () => {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data } = await supabase.from('admins').select('*').eq('id', user.id).single();
                if (data) setAdminUser(data);
                else router.push('/admin');
            } else {
                router.push('/login');
            }

            const { data: docsData, error } = await supabase
                .from('doctors')
                .select('*')
                .order('created_at', { ascending: false });

            if (docsData) setDoctors(docsData);
            setLoading(false);
        };
        fetchDoctors();
    }, [router]);

    const handleOpenModal = (doctor = null) => {
        if (doctor) {
            setEditingDoctor(doctor);
            setFormData({
                full_name: doctor.full_name || "",
                email: doctor.email || "",
                password: "", // empty during edit
                specialty: doctor.specialty || "عام",
                city: doctor.city || "",
                consultation_fee: doctor.consultation_fee || 150,
                experience_years: doctor.experience_years || 1,
                bio: doctor.bio || ""
            });
        } else {
            setEditingDoctor(null);
            setFormData({
                full_name: "",
                email: "",
                password: "Password123!", // default
                specialty: "عام",
                city: "",
                consultation_fee: 150,
                experience_years: 1,
                bio: ""
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingDoctor(null);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            if (editingDoctor) {
                // Update existing doctor
                const { error } = await supabase
                    .from('doctors')
                    .update({
                        full_name: formData.full_name,
                        specialty: formData.specialty,
                        city: formData.city,
                        consultation_fee: formData.consultation_fee,
                        experience_years: formData.experience_years,
                        bio: formData.bio
                    })
                    .eq('id', editingDoctor.id);

                if (error) throw error;
                alert("تم تحديث بيانات الطبيب بنجاح");
            } else {
                // Create new doctor via API
                const res = await fetch('/api/admin/doctors', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        fullName: formData.full_name,
                        email: formData.email,
                        password: formData.password,
                        specialty: formData.specialty,
                        city: formData.city,
                        consultation_fee: formData.consultation_fee,
                        experience_years: formData.experience_years,
                        bio: formData.bio
                    })
                });

                const data = await res.json();
                if (!data.success) throw new Error(data.error);
                alert("تم إضافة الطبيب بنجاح");
            }

            // Refresh list
            const { data: updatedDocs } = await supabase.from('doctors').select('*').order('created_at', { ascending: false });
            if (updatedDocs) setDoctors(updatedDocs);
            handleCloseModal();

        } catch (err) {
            console.error("Save error:", err);
            alert("فشل العملية: " + err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleToggleStatus = async (id, currentStatus) => {
        const { error } = await supabase.from('doctors').update({ status: 'active' }).eq('id', id);
        if (!error) alert("تم تفعيل حساب الطبيب بنجاح");
    };

    const filteredDoctors = doctors.filter(doc =>
        doc.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.specialty?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>;

    return (
        <div className="app-layout">
            {/* Sidebar Backdrop */}
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`} dir="rtl">
                <div className="sidebar-logo">
                    <h2>مدير المنصة</h2>
                    <span>لوحة التحكم الطبية</span>
                </div>
                <nav className="sidebar-nav">
                    <Link href="/admin" className="nav-item">
                        <span className="material-symbols-outlined">dashboard</span>
                        لوحة القيادة
                    </Link>
                    <Link href="/admin/users" className="nav-item">
                        <span className="material-symbols-outlined">group</span>
                        المستخدمين
                    </Link>
                    <Link href="/admin/doctors" className="nav-item active">
                        <span className="material-symbols-outlined">stethoscope</span>
                        الأطباء
                    </Link>
                    <Link href="/admin/appointments" className="nav-item">
                        <span className="material-symbols-outlined">event</span>
                        المواعيد
                    </Link>
                    <Link href="/admin/revenue" className="nav-item">
                        <span className="material-symbols-outlined">payments</span>
                        المدفوعات
                    </Link>
                </nav>
                <div className="sidebar-user" style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 'auto' }}>
                    <div className="avatar" style={{ background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {adminUser?.full_name ? adminUser.full_name.charAt(0) : "أ"}
                    </div>
                    <div className="user-info">
                        <h4>{adminUser?.full_name || "مدير النظام"}</h4>
                        <p>المشرف العام</p>
                    </div>
                </div>
            </aside>

            <main className="main-content" dir="rtl">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
                            <span className="material-symbols-outlined">menu</span>
                        </button>
                        <h1>إدارة الكادر الطبي</h1>
                    </div>
                    <div className="topbar-search">
                        <span className="material-symbols-outlined">search</span>
                        <input
                            type="text"
                            placeholder="بحث عن طبيب بالاسم أو التخصص..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <div className="page-container">
                    <div className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h3>الأطباء المسجلون ({filteredDoctors.length})</h3>
                            <button className="btn btn-primary btn-sm" onClick={() => handleOpenModal()}>إضافة طبيب جديد</button>
                        </div>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>الطبيب</th>
                                    <th>التخصص</th>
                                    <th>المدينة</th>
                                    <th>الرسوم</th>
                                    <th>الخبرة</th>
                                    <th>الحالة</th>
                                    <th>الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredDoctors.map((doc) => (
                                    <tr key={doc.id}>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                {doc.avatar_url ? (
                                                    <img src={doc.avatar_url} style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} alt="Avatar" />
                                                ) : (
                                                    <div className="avatar" style={{ background: 'var(--primary)', color: 'white', width: 36, height: 36, fontSize: 13 }}>
                                                        {doc.full_name?.charAt(0) || "د"}
                                                    </div>
                                                )}
                                                <div>
                                                    <p style={{ fontWeight: 600, fontSize: 13 }}>{doc.full_name}</p>
                                                    <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{doc.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td>{doc.specialty || "عام"}</td>
                                        <td>{doc.city || "غير محدد"}</td>
                                        <td>{doc.consultation_fee} MRU</td>
                                        <td>{doc.experience_years} سنوات</td>
                                        <td>
                                            <span className="badge badge-success">نشط</span>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 4 }}>
                                                <button className="btn btn-secondary btn-sm" style={{ padding: '6px' }} onClick={() => handleToggleStatus(doc.id)}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>visibility</span>
                                                </button>
                                                <button className="btn btn-secondary btn-sm" style={{ padding: '6px' }} onClick={() => handleOpenModal(doc)}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>edit</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filteredDoctors.length === 0 && (
                                    <tr>
                                        <td colSpan={7} style={{ textAlign: 'center', padding: 20 }}>
                                            {doctors.length === 0 ? "لا يوجد أطباء مسجلين حالياً" : "لا توجد نتائج مطابقة لبحثك"}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Add/Edit Modal */}
                {isModalOpen && (
                    <div className="modal-overlay">
                        <div className="modal-content">
                            <form onSubmit={handleSubmit}>
                                <div className="modal-header">
                                    <h3 style={{ fontSize: 16, fontWeight: 700 }}>{editingDoctor ? 'تعديل بيانات الطبيب' : 'إضافة طبيب جديد'}</h3>
                                    <button type="button" onClick={handleCloseModal} style={{ background: 'none', cursor: 'pointer' }}>
                                        <span className="material-symbols-outlined">close</span>
                                    </button>
                                </div>
                                <div className="modal-body">
                                    <div className="grid-2">
                                        <div className="form-group">
                                            <label className="form-label">الاسم الكامل</label>
                                            <input type="text" name="full_name" className="form-input" value={formData.full_name} onChange={handleInputChange} required />
                                        </div>
                                        {!editingDoctor && (
                                            <div className="form-group">
                                                <label className="form-label">البريد الإلكتروني</label>
                                                <input type="email" name="email" className="form-input" value={formData.email} onChange={handleInputChange} required />
                                            </div>
                                        )}
                                        {editingDoctor && (
                                            <div className="form-group">
                                                <label className="form-label">البريد الإلكتروني (لا يمكن تعديله)</label>
                                                <input type="email" className="form-input" value={formData.email} disabled style={{ background: '#f5f5f5' }} />
                                            </div>
                                        )}
                                    </div>

                                    {!editingDoctor && (
                                        <div className="form-group">
                                            <label className="form-label">كلمة المرور المؤقتة</label>
                                            <input type="text" name="password" className="form-input" value={formData.password} onChange={handleInputChange} required />
                                        </div>
                                    )}

                                    <div className="grid-2">
                                        <div className="form-group">
                                            <label className="form-label">التخصص</label>
                                            <select name="specialty" className="form-select" value={formData.specialty} onChange={handleInputChange}>
                                                <option value="عام">عام</option>
                                                <option value="القلب">القلب</option>
                                                <option value="الأطفال">الأطفال</option>
                                                <option value="الباطنة">الباطنة</option>
                                                <option value="الأنف والأذن">الأنف والأذن</option>
                                                <option value="العيون">العيون</option>
                                                <option value="الأسنان">الأسنان</option>
                                                <option value="الجلدية">الجلدية</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">المدينة</label>
                                            <input type="text" name="city" className="form-input" value={formData.city} onChange={handleInputChange} placeholder="مثل: الرياض، جدة..." />
                                        </div>
                                    </div>

                                    <div className="grid-2">
                                        <div className="form-group">
                                            <label className="form-label">رسوم الاستشارة (أوقية)</label>
                                            <input type="number" name="consultation_fee" className="form-input" value={formData.consultation_fee} onChange={handleInputChange} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">سنوات الخبرة</label>
                                            <input type="number" name="experience_years" className="form-input" value={formData.experience_years} onChange={handleInputChange} />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">نبذة تعريفية</label>
                                        <textarea name="bio" className="form-textarea" value={formData.bio} onChange={handleInputChange} placeholder="اكتب نبذة عن الطبيب..."></textarea>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>إلغاء</button>
                                    <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                                        {isSubmitting ? 'جاري الحفظ...' : (editingDoctor ? 'تحديث البيانات' : 'إضافة الطبيب')}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
