# Avto Zapchast: Telegram Mini App

Bitta do'kon uchun avto ehtiyot qismlar ilovasi. Loyiha egasi dasturchi emas: javoblar o'zbek tilida, oddiy so'zlar va aniq qadamlar bilan yozilsin.

## Loyiha

- **Do'kon O'sh shahrida (Qirg'iziston):** narxlar qirg'iz somida (KGS, butun son), telefonlar `+996`, o'tkazma karta yoki telefon raqamiga (masalan, MBank).
- **Vercel loyiha nomi:** `avto-zapchast-mini-app`
- **Production manzili:** https://avto-zapchast-mini-app.vercel.app
- **Telegram bot:** `@korea_zapchast_bot`
- Next.js (App Router), React, Postgres (Vercel'dagi Neon). Alohida CSS yoki UI kutubxonasi yo'q.
- `app/api`: server; `components`: ekranlar; `lib`: baza, autentifikatsiya, tarjimalar (`lib/i18n.ts`: o'zbek (kirill), rus, qirg'iz; admin bo'limi va bot xabarlari faqat o'zbek kirillda). Qidiruv lotin va kirillni birga tushunadi (`lib/translit.ts`).
- Jadvallar va namunaviy mahsulotlar bo'sh bazada birinchi so'rovda o'zi yaratiladi (`lib/schema.ts`). Mavjud baza sxemasini o'zgartirish uchun `lib/db.ts` ga migratsiya qo'shish kerak.
- Rasmlar ham Postgres'da (`images` jadvali). To'lov cheklari `private`, faqat admin ko'radi.
- Foydalanuvchi Telegram `initData` imzosi bilan aniqlanadi (`lib/auth.ts`). Bu tekshiruvni chetlab o'tadigan rejim qo'shilmasin.

## Vercel'dagi o'zgaruvchilar

| Nomi | Nima |
| --- | --- |
| `DATABASE_URL` | Neon ulanganda o'zi qo'shiladi |
| `TELEGRAM_BOT_TOKEN` | @BotFather bergan token |
| `ADMIN_IDS` | Adminlarning Telegram ID raqamlari, vergul bilan |

O'zgaruvchi almashtirilsa, yangi qiymat faqat qayta deploydan keyin ishlaydi. Maxfiy qiymatlar gitga ham, chatga ham yozilmaydi.

## Deploy tartibi

Server va baza Frankfurtda (`fra1`, `vercel.json`): O'shga yaqin va bir-biriga yonma-yon bo'lishi kerak.

**GitHub orqali (token kerak emas):** egasi repozitoriyni vercel.com/new da ulagan bo'lsa, asosiy branchga har bir push production'ga o'zi chiqadi. Pushdan oldin `npm run build` xatosiz o'tsin. O'zgaruvchi almashtirilgandan keyin Vercel'da Deployments → ⋯ → Redeploy; egasi uchun qiyin bo'lsa, navbatdagi push ham yangi qiymatni oladi. Token ulanganini tekshirish: `/api/me` ga soxta `Authorization: tma x` yuborilsa, 401 token borligini, 503 yo'qligini bildiradi.

**CLI orqali (Vercel tokeni bo'lsa):**

1. `npm ci && npm run build` xatosiz o'tsin.
2. Loyiha ulanmagan bo'lsa: `npx vercel link --yes --project avto-zapchast-mini-app --token "$VERCEL_TOKEN"`
3. Production: `npx vercel deploy --prod --yes --token "$VERCEL_TOKEN"`
4. Production manzilida `/api/bootstrap` 200 qaytarishini tekshirish.

Bulutli Claude Code sessiyasida haqiqiy token `api.vercel.com` uchun network secret sifatida saqlanadi va proksi orqali qo'shiladi. `VERCEL_TOKEN` bo'sh bo'lsa, unga ixtiyoriy soxta qiymat beriladi.

## Lokal ishga tushirish

`.env.example` ni `.env.local` ga ko'chirib to'ldiring, keyin `npm run dev`. Oddiy brauzerda katalog ochiladi, buyurtma va admin bo'limi esa faqat Telegram ichida ishlaydi.
