"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function AdminAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [adminUser, setAdminUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const router = useRouter();

    useEffect(() => {
        const fetchAppointments = async () => {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data } = await supabase.from('admins').select('*').eq('id', user.id).single();
                if (data) setAdminUser(data);
                else router.push('/admin');
            } else {
                router.push('/login');
            }

            const { data, error } = await supabase
                .from('appointments')
                .select(`
                    id, 
                    appointment_time, 
                    status, 
                    reason,
                    patient_id,
                    doctor_id,
                    doctors(full_name, specialty),
                    users!patient_id(full_name)
                `)
                .order('appointment_time', { ascending: false });

            if (data) setAppointments(data);
            if (error) console.error("Error fetching appointments:", error);
            setLoading(false);
        };
        fetchAppointments();
    }, [router]);

    const handleUpdateStatus = async (id, newStatus) => {
        const { error } = await supabase.from('appointments').update({ status: newStatus }).eq('id', id);
        if (!error) {
            setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
        } else {
            alert("فشل في تحديث الحالة: " + error.message);
        }
    };

    const filteredAppointments = appointments.filter(apt =>
        apt.users?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.doctors?.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>;

    const statusBadge = (status) => {
        switch (status) {
            case 'confirmed': return <span className="badge badge-success">مؤكد</span>;
            case 'pending': return <span className="badge badge-warning">قيد الانتظار</span>;
            case 'completed': return <span className="badge badge-info">مكتمل</span>;
            case 'cancelled': return <span className="badge badge-danger">ملغي</span>;
            default: return <span className="badge badge-primary">{status}</span>;
        }
    };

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
                    <Link href="/admin/doctors" className="nav-item">
                        <span className="material-symbols-outlined">stethoscope</span>
                        الأطباء
                    </Link>
                    <Link href="/admin/appointments" className="nav-item active">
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
                        <h1>إدارة المواعيد</h1>
                    </div>
                    <div className="topbar-search">
                        <span className="material-symbols-outlined">search</span>
                        <input
                            type="text"
                            placeholder="بحث عن موعد باسم الطبيب أو المريض..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <div className="page-container">
                    <div className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h3>سجل المواعيد ({filteredAppointments.length})</h3>
                        </div>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>المريض</th>
                                    <th>الطبيب</th>
                                    <th>الوقت</th>
                                    <th>الحالة</th>
                                    <th>الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredAppointments.map((apt) => (
                                    <tr key={apt.id}>
                                        <td>{apt.users?.full_name || "غير متوفر"}</td>
                                        <td>{apt.doctors?.full_name || "غير متوفر"}</td>
                                        <td>{new Date(apt.appointment_time).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                                        <td>{statusBadge(apt.status)}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 4 }}>
                                                <button onClick={() => handleUpdateStatus(apt.id, 'confirmed')} className="btn btn-secondary btn-sm" title="تأكيد">
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>check</span>
                                                </button>
                                                <button onClick={() => handleUpdateStatus(apt.id, 'completed')} className="btn btn-secondary btn-sm" title="إكمال">
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>verified_user</span>
                                                </button>
                                                <button onClick={() => handleUpdateStatus(apt.id, 'cancelled')} className="btn btn-secondary btn-sm" style={{ color: 'var(--danger)' }} title="إلغاء">
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filteredAppointments.length === 0 && (
                                    <tr>
                                        <td colSpan={5} style={{ textAlign: 'center', padding: 20 }}>
                                            {appointments.length === 0 ? "لا توجد سجلات مواعيد" : "لا توجد نتائج مطابقة لبحثك"}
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
