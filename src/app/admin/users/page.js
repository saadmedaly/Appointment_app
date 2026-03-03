"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function AdminUsers() {
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [adminUser, setAdminUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const fetchAllUsers = async () => {
            setLoading(true);

            // Fetch current admin info
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data } = await supabase.from('admins').select('*').eq('id', user.id).single();
                if (data) setAdminUser(data);
            } else {
                router.push('/login');
            }

            // 1. Fetch Patients from 'users' table (which now represents patients)
            const { data: patsData } = await supabase
                .from('users')
                .select('*')
                .order('created_at', { ascending: false });
            if (patsData) setPatients(patsData);

            // 2. Fetch Doctors from 'doctors' table
            const { data: docsData } = await supabase
                .from('doctors')
                .select('*')
                .order('created_at', { ascending: false });
            if (docsData) setDoctors(docsData);

            // 3. Fetch Admins from 'admins' table
            const { data: admsData } = await supabase
                .from('admins')
                .select('*')
                .order('created_at', { ascending: false });
            if (admsData) setAdmins(admsData);

            setLoading(false);
        };
        fetchAllUsers();
    }, []);

    const handleDelete = async (id, table) => {
        if (!confirm("هل أنت متأكد من حذف هذا المستخدم؟ لا يمكن تراجع عن هذا الإجراء.")) return;

        const { error } = await supabase.from(table).delete().eq('id', id);
        if (error) {
            alert("فشل الحذف: " + error.message);
        } else {
            if (table === 'users') setPatients(prev => prev.filter(p => p.id !== id));
            if (table === 'doctors') setDoctors(prev => prev.filter(d => d.id !== id));
            if (table === 'admins') setAdmins(prev => prev.filter(a => a.id !== id));
        }
    };

    const filteredPatients = patients.filter(p =>
        p.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredDoctors = doctors.filter(d =>
        d.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.specialty?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredAdmins = admins.filter(a =>
        a.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>;

    const renderTable = (dataList, roleName, table) => (
        <div className="table-responsive">
            <table className="data-table" style={{ width: '100%', marginBottom: 32 }}>
                <thead>
                    <tr>
                        <th>الاسم</th>
                        <th>البريد الإلكتروني</th>
                        <th>النوع</th>
                        {roleName === 'كادر طبي' && <th>التخصص</th>}
                        <th>تاريخ الانضمام</th>
                        <th>الإجراءات</th>
                    </tr>
                </thead>
                <tbody>
                    {dataList.length === 0 ? (
                        <tr>
                            <td colSpan={roleName === 'كادر طبي' ? 6 : 5} style={{ textAlign: 'center', padding: 20 }}>لا يوجد بيانات</td>
                        </tr>
                    ) : dataList.map((user) => (
                        <tr key={user.id}>
                            <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    {user.avatar_url ? (
                                        <img src={user.avatar_url} style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} alt="Avatar" />
                                    ) : (
                                        <div className="avatar" style={{ background: 'var(--primary)', color: 'white', width: 36, height: 36, fontSize: 13 }}>
                                            {user.full_name?.charAt(0) || "م"}
                                        </div>
                                    )}
                                    <div>
                                        <p style={{ fontWeight: 600, fontSize: 13 }}>{user.full_name}</p>
                                    </div>
                                </div>
                            </td>
                            <td>{user.email || "غير متوفر"}</td>
                            <td>
                                <span className={`badge ${roleName === 'كادر طبي' ? 'badge-info' : roleName === 'مسؤول' ? 'badge-danger' : 'badge-primary'}`}>
                                    {roleName === 'كادر طبي' ? 'طبيب' : roleName === 'مسؤول' ? 'مسؤول' : 'مريض'}
                                </span>
                            </td>
                            {roleName === 'كادر طبي' && (
                                <td><span style={{ fontSize: 13 }}>{user.specialty || "عام"}</span></td>
                            )}
                            <td><span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{new Date(user.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}</span></td>
                            <td>
                                <div style={{ display: 'flex', gap: 4 }}>
                                    <button className="btn btn-secondary btn-sm" style={{ padding: '6px 8px' }}>
                                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>edit</span>
                                    </button>
                                    <button onClick={() => handleDelete(user.id, table)} className="btn btn-secondary btn-sm" style={{ padding: '6px 8px', color: 'var(--danger)' }}>
                                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete</span>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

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
                    <Link href="/admin/users" className="nav-item active">
                        <span className="material-symbols-outlined">group</span>
                        المستخدمين
                    </Link>
                    <Link href="/admin/doctors" className="nav-item">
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
                <button onClick={async () => { await supabase.auth.signOut(); router.push('/login'); }} className="nav-item" style={{ background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'right', marginTop: 16, width: '100%' }}>
                    <span className="material-symbols-outlined">logout</span>
                    تسجيل الخروج
                </button>
            </aside>

            <main className="main-content" dir="rtl">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
                            <span className="material-symbols-outlined">menu</span>
                        </button>
                        <h1>إدارة المستخدمين</h1>
                    </div>
                    <div className="topbar-search">
                        <span className="material-symbols-outlined">search</span>
                        <input
                            type="text"
                            placeholder="بحث بالاسم أو البريد الإلكتروني..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <div className="page-container">
                    <p style={{ color: 'var(--text-secondary)', marginBottom: 24, fontSize: 14 }}>
                        البيانات يتم جلبها من 3 جداول منفصلة في Supabase (patients, doctors, admins).
                    </p>

                    <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 24 }}>
                        <div className="stat-card" style={{ borderRight: '4px solid var(--primary)' }}>
                            <div className="stat-info"><h4>الإجمالي</h4><div className="stat-value">{filteredPatients.length + filteredDoctors.length + filteredAdmins.length}</div></div>
                            <div className="stat-icon blue"><span className="material-symbols-outlined">group</span></div>
                        </div>
                        <div className="stat-card" style={{ borderRight: '4px solid var(--info)' }}>
                            <div className="stat-info"><h4>المرضى</h4><div className="stat-value">{filteredPatients.length}</div></div>
                            <div className="stat-icon blue"><span className="material-symbols-outlined">person</span></div>
                        </div>
                        <div className="stat-card" style={{ borderRight: '4px solid var(--success)' }}>
                            <div className="stat-info"><h4>الأطباء</h4><div className="stat-value">{filteredDoctors.length}</div></div>
                            <div className="stat-icon green"><span className="material-symbols-outlined">stethoscope</span></div>
                        </div>
                        <div className="stat-card" style={{ borderRight: '4px solid var(--danger)' }}>
                            <div className="stat-info"><h4>المسؤولين</h4><div className="stat-value">{filteredAdmins.length}</div></div>
                            <div className="stat-icon red"><span className="material-symbols-outlined">admin_panel_settings</span></div>
                        </div>
                    </div>

                    <div className="card">
                        <h3 style={{ marginBottom: 16 }}>المستخدمين (المرضى) - جدول Users</h3>
                        {renderTable(filteredPatients, 'مريض', 'users')}
                    </div>

                    <div className="card">
                        <h3 style={{ marginBottom: 16 }}>الأطباء - جدول Doctors</h3>
                        {renderTable(filteredDoctors, 'كادر طبي', 'doctors')}
                    </div>

                    <div className="card">
                        <h3 style={{ marginBottom: 16 }}>المسؤولين - جدول Admins</h3>
                        {renderTable(filteredAdmins, 'مسؤول', 'admins')}
                    </div>
                </div>
            </main>
        </div>
    );
}
