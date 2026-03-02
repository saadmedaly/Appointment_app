# تيلي هيلث - منصة الرعاية الصحية عن بُعد

## نظرة عامة
تيلي هيلث هي منصة شاملة للرعاية الصحية عن بُعد تربط المرضى بالأطباء المتخصصين للاستشارات الطبية عبر الإنترنت. تم بناء المشروع باستخدام Next.js 16 و React 19 مع تصميم عصري ومتجاوب.

## المميزات

### للمرضى
- 🔍 **البحث عن الأطباء**: بحث متقدم عن الأطباء حسب التخصص، المدينة، والتوفر
- 📅 **حجز المواعيد**: حجز مواعيد فورية أو مجدولة مع الأطباء
- 💬 **الاستشارات المرئية**: استشارات فيديو مباشرة مع الأطباء
- 📋 **السجلات الطبية**: الوصول إلى السجلات والتقارير الطبية
- 💬 **المراسلة**: نظام مراسلة مباشر مع الأطباء
- ⭐ **التقييمات**: تقييم الأطباء ومشاركة تجربتك
- 🔔 **الإشعارات**: تنبيهات للمواعيد والرسائل الجديدة

### للأطباء
- 📊 **لوحة التحكم**: إدارة المواعيد والمرضى
- 📝 **التقارير الطبية**: كتابة وإرسال التقارير الطبية
- 💬 **التواصل مع المرضى**: نظام مراسلة آمن
- 📅 **جدولة المواعيد**: إدارة الأوقات المتاحة

### للإدارة
- 👥 **إدارة المستخدمين**: إضافة وتعديل حسابات الأطباء والمرضى
- 📊 **التقارير والإحصائيات**: متابعة أداء المنصة
- ⚙️ **الإعدادات**: تخصيص إعدادات النظام

## التقنيات المستخدمة

- **Frontend**:
  - Next.js 16.1.6 (App Router)
  - React 19.2.3
  - CSS Modules / CSS-in-JS
  - Material Symbols Icons

- **Backend**:
  - Next.js API Routes
  - RESTful API

- **Styling**:
  - Custom CSS with CSS Variables
  - RTL (Right-to-Left) Support
  - Responsive Design

## بنية المشروع

```
full_stack_app/
├── src/
│   └── app/
│       ├── api/                    # API Routes
│       │   ├── auth/              # المصادقة والتسجيل
│       │   │   ├── login/
│       │   │   └── register/
│       │   ├── doctors/           # API الأطباء
│       │   └── appointments/      # API المواعيد
│       ├── admin/                 # صفحات الإدارة
│       ├── appointments/          # صفحة المواعيد
│       ├── booking/               # صفحة الحجز
│       ├── doctors/               # صفحة البحث عن الأطباء
│       ├── doctor-profile/        # ملف الطبيب
│       ├── doctor-reviews/        # تقييمات الطبيب
│       ├── doctor-dashboard/      # لوحة تحكم الطبيب
│       ├── login/                 # تسجيل الدخول
│       ├── register/              # التسجيل
│       ├── medical-records/       # السجلات الطبية
│       ├── medical-report/        # التقارير الطبية
│       ├── messages/              # المراسلة
│       ├── notifications/         # الإشعارات
│       ├── profile/               # الملف الشخصي
│       ├── rating/                # التقييمات
│       ├── video-consultation/    # الاستشارة المرئية
│       ├── globals.css            # الأنماط العامة
│       ├── layout.js              # التخطيط الرئيسي
│       └── page.js                # الصفحة الرئيسية
├── public/
│   └── images/                    # الصور والأيقونات
├── package.json
└── README.md
```

## التثبيت والتشغيل

### المتطلبات
- Node.js 18.x أو أحدث
- npm أو yarn أو pnpm أو bun

### خطوات التثبيت

1. استنساخ المشروع:
```bash
git clone <repository-url>
cd full_stack_app
```

2. تثبيت التبعيات:
```bash
npm install
# أو
yarn install
# أو
pnpm install
# أو
bun install
```

3. تشغيل خادم التطوير:
```bash
npm run dev
# أو
yarn dev
# أو
pnpm dev
# أو
bun dev
```

4. افتح المتصفح على العنوان [http://localhost:3000](http://localhost:3000)

## الأوامر المتاحة

```bash
# تشغيل خادم التطوير
npm run dev

# بناء المشروع للإنتاج
npm run build

# تشغيل النسخة الإنتاجية
npm start

# فحص الأخطاء
npm run lint
```

## API Endpoints

### المصادقة
- `POST /api/auth/login` - تسجيل الدخول
- `POST /api/auth/register` - إنشاء حساب جديد

### الأطباء
- `GET /api/doctors` - جلب قائمة الأطباء
  - Query Parameters:
    - `specialty` - التخصص
    - `city` - المدينة
    - `availability` - التوفر (available/unavailable)
    - `search` - البحث بالاسم

### المواعيد
- `GET /api/appointments` - جلب المواعيد
  - Query Parameters:
    - `patientId` - معرف المريض
    - `status` - حالة الموعد
    - `type` - نوع الموعد (upcoming/past)
- `POST /api/appointments` - إنشاء موعد جديد
- `PUT /api/appointments` - تحديث موعد
- `DELETE /api/appointments?id=:id` - إلغاء موعد

## بيانات التجربة

للتجربة، يمكنك استخدام الحسابات التالية:

### مريض
- البريد: `patient@example.com`
- كلمة المرور: `123456`

### طبيب
- البريد: `doctor@example.com`
- كلمة المرور: `123456`

### مدير
- البريد: `admin@example.com`
- كلمة المرور: `123456`

## المميزات القادمة

- [ ] نظام الدفع الإلكتروني
- [ ] إشعارات فورية (Push Notifications)
- [ ] تكامل مع أنظمة التأمين الصحي
- [ ] تطبيق الجوال (React Native)
- [ ] دعم اللغات المتعددة
- [ ] نظام الوصفات الطبية الإلكترونية
- [ ] تتبع الحالة الصحية والأدوية
- [ ] تحليلات وتقارير متقدمة

## المساهمة

نرحب بالمساهمات! إذا كنت تريد المساهمة في المشروع:

1. Fork المشروع
2. إنشاء فرع جديد (`git checkout -b feature/amazing-feature`)
3. Commit التغييرات (`git commit -m 'Add amazing feature'`)
4. Push للفرع (`git push origin feature/amazing-feature`)
5. فتح Pull Request

## الترخيص

هذا المشروع مفتوح المصدر ومتاح للاستخدام التعليمي والتجاري.

## الدعم والمساعدة

إذا واجهت أي مشكلة أو كان لديك أي سؤال، يمكنك:
- فتح Issue في GitHub
- التواصل عبر البريد الإلكتروني
- زيارة صفحة الوثائق

---

تم التطوير بـ ❤️ باستخدام Next.js و React
