import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-[#090a12] text-slate-900 dark:text-[#f8fafc] px-6 py-20 max-w-3xl mx-auto transition-colors duration-200">
      <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline mb-8 transition-colors">
        ← Back to BehaviorOS
      </Link>

      <h1 className="text-3xl font-black mb-2 text-slate-900 dark:text-white">Privacy Policy</h1>
      <p className="text-xs text-slate-500 dark:text-white/40 mb-8">Effective Date: September 2026 · BehaviorOS Data Protection Protocol</p>

      <div className="space-y-6 text-sm text-slate-700 dark:text-white/70 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">1. Data Ownership & Sovereignty</h2>
          <p>
            BehaviorOS treats your biometric and behavioral data with strict privacy. Your habit logs, daily mood, energy levels, and sleep hours belong entirely to you. We do not sell, rent, or monetize your personal data with advertisers or third-party data brokers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">2. What Information We Store</h2>
          <ul className="list-disc list-inside space-y-1 text-slate-600 dark:text-white/60">
            <li><strong>Account Identity:</strong> Managed securely via Clerk (email address, encrypted credentials).</li>
            <li><strong>Habit Logs:</strong> Daily completion records, optional failure reasons, and timestamps.</li>
            <li><strong>Biometric Check-ins:</strong> Daily mood ratings, 1–10 energy scores, and sleep hours.</li>
            <li><strong>Engine Metadata:</strong> Pearson correlation coefficients and risk heuristics calculated server-side.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">3. GDPR & Data Portability Compliance</h2>
          <p>
            In compliance with GDPR Article 20, you can export your entire database bundle at any time in machine-readable JSON format via <em>Settings &rarr; Data & Privacy</em>.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">4. Account Deletion (Right to Be Forgotten)</h2>
          <p>
            In compliance with GDPR Article 17, clicking <em>Delete Account</em> in your settings initiates instant account deactivation, revokes authentication tokens, and scrubs all personal habit logs.
          </p>
        </section>
      </div>
    </main>
  );
}
