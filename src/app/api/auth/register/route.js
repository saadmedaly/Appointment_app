import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request) {
    try {
        const body = await request.json();
        const { firstName, lastName, email, password, phone, role = 'patient' } = body;

        const fullName = `${firstName || ''} ${lastName || ''}`.trim() || 'Unknown';

        // التحقق من البيانات المطلوبة
        if (!email || !password) {
            return NextResponse.json(
                { success: false, error: 'البريد الإلكتروني وكلمة المرور مطلوبان' },
                { status: 400 }
            );
        }

        // 1. Sign up with Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    role: role
                }
            }
        });

        if (authError) {
            return NextResponse.json({ success: false, error: authError.message }, { status: 400 });
        }

        const userId = authData.user?.id;
        if (!userId) {
            return NextResponse.json({ success: false, error: 'تعذر إنشاء الحساب' }, { status: 400 });
        }

        // 2. Insert into role-specific table
        if (role === 'doctor') {
            const { error: insertError } = await supabase.from('doctors').upsert([{
                id: userId,
                full_name: fullName,
                email: email,
                role: 'doctor',
                specialty: 'عام'
            }]);
            if (insertError) {
                console.error("Doctor Insert error", insertError);
                return NextResponse.json({ success: false, error: `فشل حفظ بيانات الطبيب: ${insertError.message}` }, { status: 500 });
            }
        } else if (role === 'admin') {
            const { error: insertError } = await supabase.from('admins').upsert([{
                id: userId,
                full_name: fullName,
                email: email,
                role: 'admin'
            }]);
            if (insertError) {
                console.error("Admin Insert error", insertError);
                return NextResponse.json({ success: false, error: `فشل حفظ بيانات الأدمن: ${insertError.message}` }, { status: 500 });
            }
        } else {
            // Patient goes to 'users' table
            const { error: insertError } = await supabase.from('users').upsert([{
                id: userId,
                full_name: fullName,
                email: email,
                role: 'patient'
            }]);
            if (insertError) {
                console.error("User Insert error", insertError);
                return NextResponse.json({ success: false, error: `فشل حفظ بيانات المستخدم: ${insertError.message}` }, { status: 500 });
            }
        }

        return NextResponse.json({
            success: true,
            data: { user: authData.user },
            message: 'تم إنشاء الحساب بنجاح. يرجى التحقق من بريدك الإلكتروني.'
        }, { status: 201 });
    } catch (error) {
        return NextResponse.json(
            { success: false, error: 'حدث خطأ أثناء إنشاء الحساب' },
            { status: 500 }
        );
    }
}
