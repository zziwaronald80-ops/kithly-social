# KITHLY — first build

The uploaded K-shaped gradient logo is installed at `assets/kithly-logo.png` and is used as the site icon and brand mark.

## Included
- Mobile-first social website layout
- Kithly branding and uploaded logo
- Supabase email/password registration and login
- Profile records created automatically when users register
- Create text, photo and short-video posts
- Feed reads from Supabase
- SQL schema with row-level security for profiles, posts, follows, likes and comments
- Private ownership checks for user-created content and uploads

## Connect your Supabase project
1. Create a new Supabase project named **KITHLY**.
2. Open **SQL Editor** in Supabase.
3. Open `supabase/schema.sql`, copy all of it, paste it into SQL Editor and run it.
4. In Supabase, open **Project Settings → API**. Copy the Project URL and anon/public key.
5. Open `app.js` and replace:
   - `PASTE_YOUR_SUPABASE_PROJECT_URL`
   - `PASTE_YOUR_SUPABASE_ANON_KEY`
6. Save and upload the project files to the GitHub repository `kithly-social`.
7. Connect that repository to Netlify. Publish directory is the project root; no build command is required.

## Important
This is the first working foundation, not a claim that a live production service is already deployed. Supabase credentials must be added before accounts and posts can work online. Never put a Supabase `service_role` key in browser code. The anon/public key is intended for browser use with the included row-level security policies.

The first release focuses on safe social features. Real-money deposits, withdrawals, wagering and cash gifting are not enabled in this build. Add financial features only after the platform has the required legal, age, payment-provider and security reviews.
