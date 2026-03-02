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

    const handleToggleStatus = async (id, currentStatus) => {
        // Mocking a status toggle, e.g. for verification
        alert("This feature would toggle the verification status for doctor " + id);
    };

    const filteredDoctors = doctors.filter(doc =>
        doc.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.specialty?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>;

    return (
        <div className="app-layout">
            <aside className="sidebar" dir="rtl">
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
                    <div className="topbar-left"><h1>إدارة الكادر الطبي</h1></div>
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
                            <button className="btn btn-primary btn-sm">إضافة طبيب جديد</button>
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
                                                <button className="btn btn-secondary btn-sm" style={{ padding: '6px' }}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>visibility</span>
                                                </button>
                                                <button className="btn btn-secondary btn-sm" style={{ padding: '6px' }}>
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
            </main>
        </div>
    );
}
