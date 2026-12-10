/** Shown when the Firebase environment variables are missing, so the app never crashes silently. */
export default function SetupPage() {
  return (
    <main className="center-page setup">
      <h1>Firebase is not configured</h1>
      <p>
        Create a file named <code>.env.local</code> in the project root (copy <code>.env.example</code>) and add your
        Firebase web app keys, then restart <code>npm run dev</code>.
      </p>
      <p>On Vercel, add the same <code>VITE_FIREBASE_*</code> variables under Project → Settings → Environment Variables and redeploy.</p>
    </main>
  );
}
