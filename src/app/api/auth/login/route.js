import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request) {
    try {
        const body = await request.json();
        const { email, password } = body;

        // التحقق من البيانات
        if (!email || !password) {
            return NextResponse.json(
                { success: false, error: 'البريد الإلكتروني وكلمة المرور مطلوبان' },
                { status: 400 }
            );
        }

        // 1. Sign in with Supabase
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            console.error("Login Error Details:", error);
            // Custom message for email confirmation issue
            let errorMessage = 'بيانات الاعتماد غير صحيحة أو الحساب غير موجود';
            if (error.message.includes('Email not confirmed')) {
                errorMessage = 'يرجى تأكيد بريدك الإلكتروني أولاً. تفقد صندوق الوارد.';
            } else if (error.message.includes('Invalid login credentials')) {
                errorMessage = 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
            }

            return NextResponse.json(
                { success: false, error: errorMessage },
                { status: 401 }
            );
        }

        // 2. Fetch user profile based on the three tables
        let profile = null;
        let role = data.user.user_metadata?.role || 'patient';

        // Check each table to find where the user profile exists
        const { data: patientData } = await supabase.from('users').select('*').eq('id', data.user.id).single();
        if (patientData) {
            profile = patientData;
            role = 'patient';
        } else {
            const { data: docData } = await supabase.from('doctors').select('*').eq('id', data.user.id).single();
            if (docData) {
                profile = docData;
                role = 'doctor';
            } else {
                const { data: adminData } = await supabase.from('admins').select('*').eq('id', data.user.id).single();
                if (adminData) {
                    profile = adminData;
                    role = 'admin';
                }
            }
        }

        // 3. Self-healing: If user exists in Auth but not in public tables, insert them
        if (!profile) {
            console.log("Self-healing: User missing in public tables, creating now...");
            const fullName = data.user.user_metadata?.full_name || 'Anonymous';
            if (role === 'doctor') {
                await supabase.from('doctors').upsert([{ id: data.user.id, full_name: fullName, role: 'doctor', specialty: 'عام' }]);
            } else if (role === 'admin') {
                await supabase.from('admins').upsert([{ id: data.user.id, full_name: fullName, role: 'admin' }]);
            } else {
                await supabase.from('users').upsert([{ id: data.user.id, full_name: fullName, role: 'patient' }]);
            }
        }


        // 4. Update combined user data
        const finalUser = {
            id: data.user.id,
            email: data.user.email,
            role: role,
            full_name: profile?.full_name || data.user.user_metadata?.full_name || 'Generic User'
        };

        return NextResponse.json({
            success: true,
            data: {
                user: finalUser,
                token: data.session.access_token
            },
            message: 'تم تسجيل الدخول بنجاح'
        });
    } catch (error) {
        return NextResponse.json(
            { success: false, error: 'حدث خطأ أثناء تسجيل الدخول' },
            { status: 500 }
        );
    }
}
