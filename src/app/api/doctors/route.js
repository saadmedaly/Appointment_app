import { NextResponse } from 'next/server';

// Mock data - في تطبيق حقيقي، هذه البيانات ستأتي من قاعدة البيانات
const doctors = [
    {
        id: 1,
        name: "د. سارة أحمد",
        specialty: "استشارية الباطنة",
        city: "نواكشوط",
        rating: 4.8,
        reviews: 128,
        experience: 15,
        price: 200,
        available: true,
        nextSlot: "اليوم، 3:00 م",
        avatar: "#6366f1",
        image: "/images/doctor-sarah.png",
        bio: "استشارية الباطنة والأمراض المزمنة مع خبرة 15 عام في علاج السكري وأمراض القلب والضغط",
        education: "بكالوريوس الطب والجراحة - جامعة الملك سعود، ماجستير الباطنة - جامعة هارفارد",
        languages: ["العربية", "الإنجليزية"]
    },
    {
        id: 2,
        name: "د. أحمد علي",
        specialty: "استشاري أمراض القلب",
        city: "نواذيبو",
        rating: 4.9,
        reviews: 215,
        experience: 18,
        price: 250,
        available: true,
        nextSlot: "غداً، 10:00 ص",
        avatar: "#3b82f6",
        image: "/images/doctor-male-1.png",
        bio: "استشاري أمراض القلب والأوعية الدموية مع خبرة واسعة في علاج أمراض القلب التاجية",
        education: "بكالوريوس الطب - جامعة القاهرة، الزمالة الأمريكية في أمراض القلب",
        languages: ["العربية", "الإنجليزية", "الفرنسية"]
    },
    {
        id: 3,
        name: "د. ليلى محمود",
        specialty: "أخصائية أعصاب",
        city: "روصو",
        rating: 4.7,
        reviews: 94,
        experience: 12,
        price: 180,
        available: false,
        nextSlot: "بعد غد، 2:00 م",
        avatar: "#ec4899",
        image: "/images/doctor-female-1.png",
        bio: "أخصائية في طب الأعصاب وعلاج الصداع والصرع والزهايمر",
        education: "بكالوريوس الطب - جامعة الملك فيصل، دكتوراه في طب الأعصاب - ألمانيا",
        languages: ["العربية", "الإنجليزية", "الألمانية"]
    },
    {
        id: 4,
        name: "د. عمر حسن",
        specialty: "استشاري الجلدية",
        city: "نواكشوط",
        rating: 4.6,
        reviews: 156,
        experience: 14,
        price: 220,
        available: true,
        nextSlot: "اليوم، 5:00 م",
        avatar: "#10b981",
        image: "/images/doctor-male-2.png",
        bio: "استشاري الجلدية والتجميل مع خبرة في علاج حب الشباب والأكزيما",
        education: "بكالوريوس الطب - جامعة الملك عبدالعزيز، شهادة التخصص من الهيئة السعودية",
        languages: ["العربية", "الإنجليزية"]
    },
    {
        id: 5,
        name: "د. فاطمة خالد",
        specialty: "أخصائية طب الأطفال",
        city: "نواذيبو",
        rating: 4.9,
        reviews: 187,
        experience: 16,
        price: 200,
        available: true,
        nextSlot: "اليوم، 4:30 م",
        avatar: "#f59e0b",
        image: "/images/doctor-female-1.png",
        bio: "أخصائية طب الأطفال وحديثي الولادة مع خبرة واسعة في التطعيمات",
        education: "بكالوريوس الطب - جامعة الملك سعود، ماجستير طب الأطفال - بريطانيا",
        languages: ["العربية", "الإنجليزية"]
    },
    {
        id: 6,
        name: "د. محمد السيد",
        specialty: "استشاري العظام",
        city: "نواكشوط",
        rating: 4.5,
        reviews: 112,
        experience: 13,
        price: 230,
        available: false,
        nextSlot: "الأحد، 11:00 ص",
        avatar: "#8b5cf6",
        image: "/images/doctor-male-1.png",
        bio: "استشاري جراحة العظام والمفاصل مع تخصص في الإصابات الرياضية",
        education: "بكالوريوس الطب - جامعة عين شمس، الزمالة الكندية في جراحة العظام",
        languages: ["العربية", "الإنجليزية"]
    }
];

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);

        // استخراج معايير البحث من query parameters
        const specialty = searchParams.get('specialty');
        const city = searchParams.get('city');
        const availability = searchParams.get('availability');
        const searchQuery = searchParams.get('search');

        let filteredDoctors = [...doctors];

        // تطبيق الفلاتر
        if (specialty && specialty !== 'جميع التخصصات') {
            filteredDoctors = filteredDoctors.filter(doc =>
                doc.specialty.includes(specialty)
            );
        }

        if (city && city !== 'جميع المدن') {
            filteredDoctors = filteredDoctors.filter(doc => doc.city === city);
        }

        if (availability === 'available') {
            filteredDoctors = filteredDoctors.filter(doc => doc.available === true);
        } else if (availability === 'unavailable') {
            filteredDoctors = filteredDoctors.filter(doc => doc.available === false);
        }

        if (searchQuery) {
            filteredDoctors = filteredDoctors.filter(doc =>
                doc.name.includes(searchQuery) ||
                doc.specialty.includes(searchQuery)
            );
        }

        return NextResponse.json({
            success: true,
            data: filteredDoctors,
            total: filteredDoctors.length
        });
    } catch (error) {
        return NextResponse.json(
            { success: false, error: 'حدث خطأ أثناء جلب البيانات' },
            { status: 500 }
        );
    }
}
