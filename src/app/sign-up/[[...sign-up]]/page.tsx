import AuthLayout from "@/components/auth/AuthLayout";
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <AuthLayout mode="sign-up">
      <SignUp
        appearance={{
          elements: {
            formButtonPrimary:
              "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-sm font-semibold shadow-lg shadow-indigo-600/25",
            card: "bg-transparent shadow-none",
            headerTitle: "hidden",
            headerSubtitle: "hidden",
            socialButtonsBlockButton:
              "bg-white dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.08] hover:bg-slate-50 dark:hover:bg-white/[0.1] text-slate-700 dark:text-white/80 shadow-xs",
            socialButtonsBlockButtonText: "text-slate-700 dark:text-white/80 font-semibold",
            formFieldInput:
              "bg-slate-50 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/25 focus:border-indigo-500/50 focus:ring-indigo-500/20",
            formFieldLabel: "text-slate-600 dark:text-white/50 text-xs font-semibold",
            footerActionLink: "text-indigo-600 dark:text-indigo-400 hover:underline font-semibold",
            identityPreviewEditButton: "text-indigo-600 dark:text-indigo-400",
            formFieldAction: "text-indigo-600 dark:text-indigo-400",
            dividerLine: "bg-slate-200 dark:bg-white/[0.08]",
            dividerText: "text-slate-400 dark:text-white/30 font-medium",
            footer: "hidden",
          },
        }}
        fallbackRedirectUrl="/dashboard"
      />
    </AuthLayout>
  );
}
