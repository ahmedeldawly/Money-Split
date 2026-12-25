# Money Split — الوثيقة المعمارية (Architecture Document)

> نظام محاسبة شخصي لتسجيل الدخل اليومي وتقسيمه تلقائيًا حسب نسب قابلة للتخصيص.

---

## 1. نظرة عامة على البنية (High-Level Architecture)

```
┌─────────────────────────────────────────────────────────┐
│                      Codebase واحد                        │
│                  Next.js 14 (App Router) + TS             │
├───────────────┬───────────────────┬───────────────────────┤
│   Web (SSR)    │   PWA (Mobile)     │  Tauri (Windows)      │
│  Responsive UI │  Installable+Offline│  EXE/MSI Wrapper     │
└───────┬───────┴─────────┬─────────┴───────────┬───────────┘
        │                 │                     │
        └─────────────────┴─────────────────────┘
                          │
              ┌───────────▼────────────┐
              │   Local Data Layer      │
              │  IndexedDB (Dexie.js)   │
              │  - Offline queue        │
              │  - Cache read-models    │
              └───────────┬────────────┘
                          │ Sync Engine
              ┌───────────▼────────────┐
              │   Supabase (Backend)    │
              │  - Postgres + RLS       │
              │  - Auth                 │
              │  - Storage (اختياري)     │
              └─────────────────────────┘
```

**فكرة التصميم:** واجهة واحدة (Next.js + React + TypeScript) تُبنى مرة، وتُغلَّف مرتين:
- بواسطة **next-pwa** لتصبح تطبيق هاتف قابل للتثبيت.
- بواسطة **Tauri** لتصبح تطبيق سطح مكتب لويندوز (Tauri يستضيف نفس الـ build الخاص بالويب داخل WebView خفيف، وليس Chromium كامل مثل Electron — لذلك حجم أصغر وأداء أفضل).

كل منطق الأعمال (حساب التوزيع، القواعد، التحقق) يعيش في **Services Layer** مستقلة عن الواجهة، بحيث تعمل بنفس الطريقة سواء التطبيق أونلاين أو أوفلاين.

---

## 2. تدفق المستخدم (User Flow) المختصر

```
تسجيل الدخول / Guest Mode
        │
        ▼
   Onboarding (أول مرة فقط)
   1) ترحيب  2) تحديد النسب  3) هدف شهري
        │
        ▼
      Dashboard ──────────────┐
   (ملخص اليوم/الشهر،         │
    توزيع الدخل، المحافظ)      │
        │                     │
        ▼                     ▼
  + إضافة يومية          فتح صفحة فرعية:
  (Live Calculation)     المحافظ / المصروفات
        │                البنزين / الصيانة
        ▼                الإيجار / التقارير
   حفظ → تحديث Ledger    التقويم / الإعدادات
   → تحديث أرصدة المحافظ
```

---

## 3. قائمة الصفحات (Pages)

| المسار | الصفحة | ملاحظات |
|---|---|---|
| `/login`, `/signup`, `/forgot-password` | المصادقة | + زر "استخدام بدون حساب" |
| `/onboarding` | إعداد أولي | 3 خطوات، Skip متاح |
| `/` (Dashboard) | الرئيسية | Cards + توزيع + محافظ + نشاط أخير |
| `/entries` | سجل اليوميات | فلاتر + بحث |
| `/entries/new` | إضافة يومية | Live calculation |
| `/wallets` | المحافظ | كل Wallet ورصيدها |
| `/wallets/fuel` | البنزين | مخصص/مصروف/متبقي + تفويلات |
| `/wallets/maintenance` | الصيانة | سجل الصيانة |
| `/wallets/rent` | الإيجار | Progress نحو قيمة الإيجار |
| `/expenses` | المصروفات | كل المصروفات مع فلاتر |
| `/reports` | التقارير | إجماليات + مقارنة شهور |
| `/calendar` | التقويم | عرض شهري بالأيام |
| `/settings` | الإعدادات | النسب، الأقسام، العملة، اللغة، Theme |
| `/settings/categories` | إدارة الأقسام | إنشاء/ترتيب/ألوان |

---

## 4. قائمة المكوّنات الأساسية (Components)

```
components/
├── ui/                      # shadcn primitives (Button, Card, Dialog...)
├── dashboard/
│   ├── GreetingHeader.tsx
│   ├── SummaryCard.tsx
│   ├── AllocationDonutChart.tsx
│   ├── WalletMiniCard.tsx
│   ├── MonthlyProgressBar.tsx
│   └── RecentActivityList.tsx
├── entries/
│   ├── EntryForm.tsx
│   ├── LiveAllocationPreview.tsx
│   ├── EntryTable.tsx
│   ├── EntryFilters.tsx
│   └── DeleteEntryDialog.tsx
├── wallets/
│   ├── WalletCard.tsx
│   ├── FuelLogForm.tsx
│   └── MaintenanceLogForm.tsx
├── expenses/
│   ├── ExpenseForm.tsx
│   └── ExpenseTable.tsx
├── reports/
│   ├── IncomeLineChart.tsx
│   ├── WeeklyBarChart.tsx
│   └── MonthComparisonCard.tsx
├── settings/
│   ├── CategoryEditor.tsx
│   ├── CategoryPercentageSlider.tsx
│   └── DragSortableList.tsx
├── shared/
│   ├── EmptyState.tsx
│   ├── ErrorBoundary.tsx
│   ├── LoadingSkeleton.tsx
│   ├── Toast.tsx
│   └── ConfirmDialog.tsx
└── layout/
    ├── SidebarDesktop.tsx     # يمين، RTL
    ├── BottomNavMobile.tsx
    └── CommandPalette.tsx     # Ctrl+K
```

---

## 5. مخطط قاعدة البيانات (ERD)

```
users (Supabase Auth)
  └─< profiles (1:1)
        currency, language, theme, monthly_target, pin_hash?

profiles ─< categories (1:N)
  id, user_id, name, percentage, color, icon, sort_order, is_active

categories ─< daily_allocations (1:N)
daily_entries ─< daily_allocations (1:N)   # snapshot لكل قسم وقت الإدخال

profiles ─< daily_entries (1:N)
  id, user_id, date, income, note, created_at

profiles ─< expenses (1:N)
  id, user_id, category_id, amount, date, note

profiles ─< wallets (1:N)   # واحد لكل category (متولد تلقائيًا)
  id, user_id, category_id, cached_balance, updated_at

profiles ─< fuel_records (1:N)
  id, user_id, date, amount, liters, price_per_liter, odometer_km

profiles ─< maintenance_records (1:N)
  id, user_id, type, cost, date, note

profiles ─< transactions (1:N)     # Ledger الموحّد — مصدر الحقيقة للأرصدة
  id, user_id, category_id, type[allocation|expense|adjustment],
  amount, date, description, source_table, source_id, created_at

profiles ─< monthly_targets (1:N)
  id, user_id, month, target_income
```

**قاعدة مهمة:** رصيد أي Wallet = `SUM(transactions WHERE type='allocation') - SUM(type='expense') + SUM(type='adjustment')` لنفس الـ category. الحقل `cached_balance` في `wallets` هو Cache فقط يُعاد حسابه/تحديثه عبر Trigger أو بعد كل عملية، وليس مصدر الحقيقة.

---

## 6. مخطط قاعدة البيانات SQL (مبسّط)

```sql
create table profiles (
  id uuid primary key references auth.users(id),
  display_name text,
  currency text default 'EGP',
  language text default 'ar',
  theme text default 'dark',
  created_at timestamptz default now()
);

create table categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) not null,
  name text not null,
  percentage numeric(5,2) not null check (percentage >= 0 and percentage <= 100),
  color text not null,
  icon text,
  sort_order int default 0,
  is_active boolean default true
);

create table daily_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) not null,
  entry_date date not null,
  income numeric(12,2) not null check (income >= 0),
  note text,
  created_at timestamptz default now()
);

create table daily_allocations (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid references daily_entries(id) on delete cascade not null,
  category_id uuid references categories(id) not null,
  percentage_snapshot numeric(5,2) not null,
  amount numeric(12,2) not null
);

create table expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) not null,
  category_id uuid references categories(id) not null,
  amount numeric(12,2) not null check (amount > 0),
  expense_date date not null,
  note text
);

create table wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) not null,
  category_id uuid references categories(id) unique not null,
  cached_balance numeric(12,2) default 0,
  updated_at timestamptz default now()
);

create table fuel_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) not null,
  record_date date not null,
  amount numeric(12,2) not null,
  liters numeric(8,2),
  price_per_liter numeric(8,2),
  odometer_km numeric(10,1)
);

create table maintenance_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) not null,
  type text not null,
  cost numeric(12,2) not null,
  record_date date not null,
  note text
);

create table transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) not null,
  category_id uuid references categories(id),
  type text check (type in ('allocation','expense','adjustment')) not null,
  amount numeric(12,2) not null,
  txn_date date not null,
  description text,
  source_table text,
  source_id uuid,
  created_at timestamptz default now()
);

create table monthly_targets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) not null,
  target_month date not null,
  target_income numeric(12,2) not null
);

-- Row Level Security (على كل جدول)
alter table categories enable row level security;
create policy "own rows" on categories for all using (auth.uid() = user_id);
-- (نفس النمط يتكرر على باقي الجداول)
```

---

## 7. هيكل المجلدات (Folder Structure)

```
money-split/
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── (auth)/login, signup, forgot-password
│   │   ├── (app)/dashboard, entries, wallets, expenses,
│   │   │           reports, calendar, settings
│   │   └── layout.tsx
│   ├── components/               # (انظر قسم 4)
│   ├── features/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── income/
│   │   ├── expenses/
│   │   ├── wallets/
│   │   ├── reports/
│   │   └── settings/
│   ├── services/
│   │   ├── allocationEngine.ts   # calculateAllocations()
│   │   ├── ledgerService.ts
│   │   ├── walletService.ts
│   │   └── syncService.ts        # Offline <-> Supabase
│   ├── lib/
│   │   ├── supabaseClient.ts
│   │   ├── db.ts                 # Dexie (IndexedDB) schema
│   │   └── validation/           # Zod schemas
│   ├── hooks/
│   │   ├── useDailyEntries.ts
│   │   ├── useWallets.ts
│   │   └── useOfflineSync.ts
│   ├── types/
│   ├── i18n/
│   │   ├── ar.json
│   │   └── en.json
│   └── styles/
├── src-tauri/                    # Tauri desktop wrapper
├── public/
├── supabase/
│   └── migrations/
├── tests/
├── .env.example
└── README.md
```

---

## 8. محرك الحساب (Allocation Engine) — منطق أساسي

```ts
// services/allocationEngine.ts
interface CategoryInput { id: string; percentage: number }
interface Allocation { categoryId: string; amount: number }

export function calculateAllocations(
  income: number,
  categories: CategoryInput[]
): Allocation[] {
  const raw = categories.map(c => ({
    categoryId: c.id,
    exact: (income * c.percentage) / 100,
  }));

  // تقريب كل قيمة، مع حساب فرق التقريب وإعطائه لآخر قسم
  const rounded = raw.map(r => ({ ...r, amount: Math.round(r.exact * 100) / 100 }));
  const totalRounded = rounded.reduce((s, r) => s + r.amount, 0);
  const diff = Math.round((income - totalRounded) * 100) / 100;

  if (diff !== 0 && rounded.length > 0) {
    rounded[rounded.length - 1].amount = Math.round(
      (rounded[rounded.length - 1].amount + diff) * 100
    ) / 100;
  }

  return rounded.map(({ categoryId, amount }) => ({ categoryId, amount }));
}
```

اختبار الحالة المذكورة: `income=999, [30,20,40,10]` → المجموع بعد التقريب يساوي 999 بالضبط، والفرق يُضاف لقسم "الاحتياطي" (آخر قسم).

---

## 9. خارطة الطريق (Development Roadmap)

| المرحلة | المحتوى |
|---|---|
| 1 | Architecture (هذه الوثيقة) ✅ |
| 2 | Database Schema + Supabase setup + Migrations |
| 3 | Authentication (Login/Signup/Guest) |
| 4 | **Dashboard UI بـ Mock Data** (القادم مباشرة) |
| 5 | إضافة اليومية + Allocation Engine |
| 6 | المحافظ (Wallets) وربطها بالـ Ledger |
| 7 | المصروفات |
| 8 | التقارير + الرسوم البيانية |
| 9 | Offline Mode (Dexie + Sync) |
| 10 | PWA |
| 11 | Desktop App (Tauri) |
| 12 | Unit Tests |
| 13 | Export (PDF/Excel/CSV) + Backup |
| 14 | Build & Deploy + README |

---

## الخطوة التالية

هبدأ دلوقتي بتنفيذ **تصميم الـ Dashboard** (Desktop + Mobile) ببيانات وهمية (Mock Data) زي ما طلبت في نقطة 81، عشان توافق على الشكل قبل ما نربطه بقاعدة البيانات الحقيقية.
