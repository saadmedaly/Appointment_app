"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function MessagesPage() {
    const [currentUser, setCurrentUser] = useState(null);
    const [contacts, setContacts] = useState([]);
    const [activeContact, setActiveContact] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    useEffect(() => {
        initChat();
    }, []);

    const initChat = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            setLoading(false);
            return;
        }

        let profile = null;
        let role = 'patient';

        // try fetching from users (patients) first
        const { data: patientData } = await supabase.from('users').select('*').eq('id', user.id).single();
        if (patientData) {
            profile = patientData;
            role = 'patient';
        } else {
            // try doctors
            const { data: docData } = await supabase.from('doctors').select('*').eq('id', user.id).single();
            if (docData) {
                profile = docData;
                role = 'doctor';
            }
        }

        if (profile) {
            setCurrentUser({ ...profile, role });
        }

        // Fetch contacts based on role
        if (role === 'patient') {
            // Patient contacts are their previous doctors (from appointments)
            const { data } = await supabase
                .from('appointments')
                .select(`doctors:doctor_id(id, full_name, avatar_url)`)
                .eq('patient_id', profile.id);

            if (data) {
                const uniqueDoctors = new Map();
                data.forEach(apt => {
                    const docInfo = Array.isArray(apt.doctors) ? apt.doctors[0] : apt.doctors;
                    if (docInfo && !uniqueDoctors.has(docInfo.id)) {
                        uniqueDoctors.set(docInfo.id, {
                            id: docInfo.id,
                            name: docInfo.full_name || "طبيب مجهول",
                            avatar: docInfo.avatar_url || null,
                            unread: false
                        });
                    }
                });
                setContacts(Array.from(uniqueDoctors.values()));
            }
        } else {
            // Doctor contacts are their previous patients
            const { data } = await supabase
                .from('appointments')
                .select(`patient_id, users!patient_id(full_name, avatar_url)`)
                .eq('doctor_id', profile.id);

            if (data) {
                const uniquePatients = new Map();
                data.forEach(apt => {
                    if (!uniquePatients.has(apt.patient_id)) {
                        uniquePatients.set(apt.patient_id, {
                            id: apt.patient_id,
                            name: apt.users?.full_name || "مريض مجهول",
                            avatar: apt.users?.avatar_url || null,
                            unread: false
                        });
                    }
                });
                setContacts(Array.from(uniquePatients.values()));
            }
        }
        setLoading(false);
    };

    const loadMessages = async (contact) => {
        setActiveContact(contact);
        if (!currentUser || !contact) return;

        const { data, error } = await supabase
            .from('messages')
            .select('*')
            .or(`and(sender_id.eq.${currentUser.id},receiver_id.eq.${contact.id}),and(sender_id.eq.${contact.id},receiver_id.eq.${currentUser.id})`)
            .order('created_at', { ascending: true });

        if (data) setMessages(data);
    };

    const sendMessage = async () => {
        if (!newMessage.trim() || !activeContact || !currentUser) return;

        const msgObj = {
            sender_id: currentUser.id,
            receiver_id: activeContact.id,
            content: newMessage,
            is_read: false
        };

        const { data, error } = await supabase.from('messages').insert([msgObj]).select();
        if (data && data.length > 0) {
            setMessages([...messages, data[0]]);
            setNewMessage("");
        }
    };

    return (
        <div className="app-layout">
            {/* Sidebar Backdrop */}
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo"><h2>تلي هيلث</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/" className="nav-item"><span className="material-symbols-outlined">home</span>الرئيسية</Link>
                    <Link href="/doctors" className="nav-item"><span className="material-symbols-outlined">search</span>الأطباء</Link>
                    <Link href="/appointments" className="nav-item"><span className="material-symbols-outlined">calendar_today</span>المواعيد</Link>
                    <Link href="/messages" className="nav-item active"><span className="material-symbols-outlined">chat</span>الرسائل</Link>
                </nav>
            </aside>
            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
                            <span className="material-symbols-outlined">menu</span>
                        </button>
                        <h1>المحادثات</h1>
                    </div>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: 40 }}>جاري استرجاع المحادثات...</div>
                ) : (
                    <div className="page-container chat-page-container" style={{ padding: 0, height: 'calc(100vh - var(--topbar-height) - 40px)', background: 'var(--white)', borderRadius: 'var(--radius)', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
                        <div className="chat-layout" style={{ display: 'flex', height: '100%' }}>

                            {/* Conversations List */}
                            <div className={`contacts-list ${activeContact ? 'hide-on-mobile' : ''}`} style={{ width: 340, borderLeft: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ padding: 20, borderBottom: '1px solid var(--border-light)' }}>
                                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>جهات الاتصال</h3>
                                    <input className="form-input" placeholder="بحث..." style={{ width: '100%' }} />
                                </div>
                                <div style={{ flex: 1, overflow: 'auto' }}>
                                    {contacts.length === 0 ? (
                                        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, marginTop: 40 }}>لا توجد جهات اتصال سابقة</p>
                                    ) : contacts.map((contact) => (
                                        <div
                                            key={contact.id}
                                            onClick={() => loadMessages(contact)}
                                            style={{
                                                display: 'flex', gap: 12, padding: '14px 20px', cursor: 'pointer',
                                                background: activeContact?.id === contact.id ? 'var(--primary-light)' : 'transparent',
                                                borderBottom: '1px solid var(--border-light)', transition: 'all 0.2s'
                                            }}
                                        >
                                            {contact.avatar ? (
                                                <img src={contact.avatar} style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} alt="Avatar" />
                                            ) : (
                                                <div className="avatar" style={{ background: 'var(--primary)', color: 'white', flexShrink: 0, width: 40, height: 40, fontSize: 16 }}>{contact.name[0]}</div>
                                            )}
                                            <div style={{ flex: 1, alignSelf: 'center' }}>
                                                <h4 style={{ fontSize: 14, fontWeight: 600 }}>{contact.name}</h4>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Chat Area */}
                            <div className={`chat-area ${!activeContact ? 'hide-on-mobile' : ''}`} style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
                                {!activeContact ? (
                                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', flexDirection: 'column', gap: 12 }}>
                                        <span className="material-symbols-outlined" style={{ fontSize: 64, opacity: 0.5 }}>chat</span>
                                        <p>اختر محادثة للبدء في التواصل</p>
                                    </div>
                                ) : (
                                    <>
                                        {/* Chat Header */}
                                        <div style={{ padding: '16px 24px', background: 'var(--white)', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <button
                                                className="btn btn-secondary btn-sm mobile-only"
                                                onClick={() => setActiveContact(null)}
                                                style={{ padding: '4px', minWidth: 'auto' }}
                                            >
                                                <span className="material-symbols-outlined">arrow_forward</span>
                                            </button>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                {activeContact.avatar ? (
                                                    <img src={activeContact.avatar} style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} alt="Avatar" />
                                                ) : (
                                                    <div className="avatar" style={{ background: 'var(--primary)', color: 'white' }}>{activeContact.name[0]}</div>
                                                )}
                                                <h4 style={{ fontSize: 16, fontWeight: 700 }}>{activeContact.name}</h4>
                                            </div>
                                        </div>

                                        {/* Messages Array */}
                                        <div style={{ flex: 1, padding: 24, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
                                            {messages.length === 0 ? (
                                                <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, marginTop: 'auto', marginBottom: 'auto' }}>لا توجد رسائل سابقة. ابدأ المحادثة الآن!</p>
                                            ) : messages.map(msg => {
                                                const isMine = msg.sender_id === currentUser.id;
                                                return (
                                                    <div key={msg.id} style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
                                                        <div style={{
                                                            background: isMine ? 'var(--primary)' : 'var(--white)',
                                                            color: isMine ? 'white' : 'var(--text-primary)',
                                                            padding: '12px 16px',
                                                            borderRadius: 'var(--radius)',
                                                            maxWidth: '70%',
                                                            border: isMine ? 'none' : '1px solid var(--border-light)',
                                                            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                                                        }}>
                                                            <p style={{ fontSize: 14, lineHeight: 1.5 }}>{msg.content}</p>
                                                            <span style={{ fontSize: 10, display: 'block', marginTop: 4, opacity: isMine ? 0.8 : 0.5, textAlign: isMine ? 'left' : 'right' }}>
                                                                {new Date(msg.created_at).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {/* Input Area */}
                                        <div style={{ padding: '16px 24px', background: 'var(--white)', borderTop: '1px solid var(--border-light)', display: 'flex', gap: 12 }}>
                                            <input
                                                className="form-input"
                                                placeholder="اكتب رسالة..."
                                                style={{ flex: 1 }}
                                                value={newMessage}
                                                onChange={e => setNewMessage(e.target.value)}
                                                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                                            />
                                            <button className="btn btn-primary" style={{ padding: '8px 16px' }} onClick={sendMessage}>
                                                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>send</span>
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
