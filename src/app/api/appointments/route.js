import { NextResponse } from 'next/server';

// Mock data للمواعيد
let appointments = [
    {
        id: 1,
        patientId: 1,
        doctorId: 3,
        doctorName: "د. ليلى محمود",
        specialty: "أخصائية أعصاب",
        date: "2024-03-10",
        time: "16:30",
        type: "استشارة فيديو",
        status: "مؤكد",
        avatar: "/images/doctor-female-1.png",
        price: 180,
        notes: "استشارة بخصوص الصداع المتكرر"
    },
    {
        id: 2,
        patientId: 1,
        doctorId: 2,
        doctorName: "د. أحمد علي",
        specialty: "استشاري أمراض القلب",
        date: "2024-03-11",
        time: "10:00",
        type: "استشارة فيديو",
        status: "مؤكد",
        avatar: "/images/doctor-male-1.png",
        price: 250,
        notes: "متابعة دورية لضغط الدم"
    },
    {
        id: 3,
        patientId: 1,
        doctorId: 1,
        doctorName: "د. سارة أحمد",
        specialty: "استشارية الباطنة",
        date: "2024-03-15",
        time: "15:00",
        type: "كشف في العيادة",
        status: "قيد الانتظار",
        avatar: "/images/doctor-sarah.png",
        price: 200,
        notes: "فحص دوري شامل"
    }
];

// GET - جلب جميع المواعيد أو مواعيد محددة
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const patientId = searchParams.get('patientId');
        const status = searchParams.get('status');
        const type = searchParams.get('type'); // upcoming or past

        let filteredAppointments = [...appointments];

        // تصفية حسب المريض
        if (patientId) {
            filteredAppointments = filteredAppointments.filter(
                apt => apt.patientId === parseInt(patientId)
            );
        }

        // تصفية حسب الحالة
        if (status) {
            filteredAppointments = filteredAppointments.filter(
                apt => apt.status === status
            );
        }

        // تصفية حسب النوع (قادم أو سابق)
        const today = new Date();
        if (type === 'upcoming') {
            filteredAppointments = filteredAppointments.filter(
                apt => new Date(apt.date) >= today
            );
        } else if (type === 'past') {
            filteredAppointments = filteredAppointments.filter(
                apt => new Date(apt.date) < today
            );
        }

        return NextResponse.json({
            success: true,
            data: filteredAppointments,
            total: filteredAppointments.length
        });
    } catch (error) {
        return NextResponse.json(
            { success: false, error: 'حدث خطأ أثناء جلب المواعيد' },
            { status: 500 }
        );
    }
}

// POST - إنشاء موعد جديد
export async function POST(request) {
    try {
        const body = await request.json();

        // التحقق من البيانات المطلوبة
        const requiredFields = ['doctorId', 'date', 'time', 'type'];
        for (const field of requiredFields) {
            if (!body[field]) {
                return NextResponse.json(
                    { success: false, error: `الحقل ${field} مطلوب` },
                    { status: 400 }
                );
            }
        }

        // إنشاء موعد جديد
        const newAppointment = {
            id: appointments.length + 1,
            patientId: body.patientId || 1,
            doctorId: body.doctorId,
            doctorName: body.doctorName,
            specialty: body.specialty,
            date: body.date,
            time: body.time,
            type: body.type,
            status: "قيد الانتظار",
            avatar: body.avatar,
            price: body.price,
            notes: body.notes || ""
        };

        appointments.push(newAppointment);

        return NextResponse.json({
            success: true,
            data: newAppointment,
            message: 'تم حجز الموعد بنجاح'
        }, { status: 201 });
    } catch (error) {
        return NextResponse.json(
            { success: false, error: 'حدث خطأ أثناء إنشاء الموعد' },
            { status: 500 }
        );
    }
}

// PUT - تحديث موعد
export async function PUT(request) {
    try {
        const body = await request.json();
        const { id, ...updates } = body;

        if (!id) {
            return NextResponse.json(
                { success: false, error: 'معرف الموعد مطلوب' },
                { status: 400 }
            );
        }

        const appointmentIndex = appointments.findIndex(apt => apt.id === id);

        if (appointmentIndex === -1) {
            return NextResponse.json(
                { success: false, error: 'الموعد غير موجود' },
                { status: 404 }
            );
        }

        appointments[appointmentIndex] = {
            ...appointments[appointmentIndex],
            ...updates
        };

        return NextResponse.json({
            success: true,
            data: appointments[appointmentIndex],
            message: 'تم تحديث الموعد بنجاح'
        });
    } catch (error) {
        return NextResponse.json(
            { success: false, error: 'حدث خطأ أثناء تحديث الموعد' },
            { status: 500 }
        );
    }
}

// DELETE - إلغاء موعد
export async function DELETE(request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json(
                { success: false, error: 'معرف الموعد مطلوب' },
                { status: 400 }
            );
        }

        const appointmentIndex = appointments.findIndex(
            apt => apt.id === parseInt(id)
        );

        if (appointmentIndex === -1) {
            return NextResponse.json(
                { success: false, error: 'الموعد غير موجود' },
                { status: 404 }
            );
        }

        // تحديث الحالة إلى "ملغي" بدلاً من الحذف
        appointments[appointmentIndex].status = "ملغي";

        return NextResponse.json({
            success: true,
            message: 'تم إلغاء الموعد بنجاح'
        });
    } catch (error) {
        return NextResponse.json(
            { success: false, error: 'حدث خطأ أثناء إلغاء الموعد' },
            { status: 500 }
        );
    }
}
