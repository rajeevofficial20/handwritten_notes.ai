# ScribNote AI — Firebase Edition (Auth + Google Login + Firestore + Gemini AI)

## Setup in 3 Minutes
1. Open [console.firebase.google.com](https://console.firebase.google.com) -> Create Project.
2. **Authentication -> Sign-in method** -> Enable **Email/Password** AND **Google**.
3. **Authentication -> Settings -> Authorized domains** -> Add your Vercel domain (e.g. `handwrittennotesai.vercel.app`).
4. **Firestore Database -> Create database** (Production mode, Mumbai `asia-south1`).
5. **Firestore Database -> Rules** -> Copy-paste everything from `firestore.rules` and click **Publish**.
6. **Project Settings -> General -> Your apps -> Web (`</>`)** -> Copy `firebaseConfig` and paste into `config.js`.
7. Upload all files to GitHub -> Vercel auto-deploys!
8. Sign up/Login on your live site -> In Firebase Console **Firestore -> `users` -> your document**, change `isAdmin` from `false` to `true` (gives you Unlimited Credits + Admin Shield!).
