import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AppLayout from "@/components/dashboard/AppLayout";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Settings — BehaviorOS",
  description: "Manage your account and preferences.",
};

export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  let user = null;
  try {
    user = await currentUser();
  } catch (e: unknown) {
    if ((e as { digest?: string })?.digest === "DYNAMIC_SERVER_USAGE") {
      throw e;
    }
    console.warn("[SettingsLayout] Failed to retrieve currentUser:", e);
  }

  if (!user) {
    redirect("/sign-in");
  }

  return (
    <AppLayout userName={user.firstName || user.emailAddresses?.[0]?.emailAddress || "there"}>
      {children}
    </AppLayout>
  );
}
