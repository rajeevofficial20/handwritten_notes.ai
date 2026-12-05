# ScribNote AI — Complete Deploy Guide (Free Supabase + 0% Fee UPI + Telegram Alert)

## Step 1: Free Supabase Setup (Login + Credits + Admin Panel)
1. [supabase.com](https://supabase.com) par free account banayein aur **New Project** create karein.
2. Left menu me **SQL Editor** kholein, `supabase-schema.sql` ka pura code paste karke **Run** dabayein.
3. **Authentication -> Providers -> Email** me jaakar **Confirm email** OFF kar dein (taaki students bina email verify kiye turant login kar sakein).
4. **Project Settings -> API** se apna `Project URL` aur `anon public` key copy karein.

## Step 2: `config.js` Edit Karein
`config.js` kholein aur apni details daalein:
- `UPI_ID`: apni real GPay / PhonePe / Paytm UPI ID (jaise `yourname@okaxis`)
- `MERCHANT_NAME`: apni site ka naam
- `ADMIN_EMAIL`: apna email (jisse aap Admin banenge)
- `SUPABASE_URL` aur `SUPABASE_ANON_KEY`: Step 1 se copy kiye hue values

## Step 3: GitHub + Vercel par Deploy Karein
1. Is folder ki saari files GitHub repo me push karein.
2. [vercel.com](https://vercel.com) par repo import karke **Deploy** kar dein.
3. Live site par jaakar apne `ADMIN_EMAIL` se **Sign up** karein.
4. Supabase **SQL Editor** me ye 1 line run karein (apna email daal kar):
   ```sql
   update public.profiles set is_admin = true where email = 'your-email@gmail.com';
   ```
   Ab sirf aapko top bar me **Admin Shield** button dikhega!

## Step 4 (Optional): Phone par Instant Telegram Alert + Live Gemini AI
Vercel Project **Settings -> Environment Variables** me add karein aur Redeploy karein:
- `GEMINI_API_KEY` — Google AI Studio se free key (real AI notes ke liye)
- `TELEGRAM_BOT_TOKEN` — Telegram par `@BotFather` se `/newbot` banakar milega
- `TELEGRAM_CHAT_ID` — `@userinfobot` ko message karke apna Chat ID lein

Har naye UPI UTR submit par aapke Telegram par turant alert aa jayega!
