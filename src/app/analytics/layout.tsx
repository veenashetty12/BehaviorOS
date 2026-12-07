import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AppLayout from "@/components/dashboard/AppLayout";

export const metadata = {
  title: "Analytics — BehaviorOS",
  description: "Deep insights into your behavior patterns.",
};

export default async function AnalyticsLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  return (
    <AppLayout userName={user.firstName || user.emailAddresses[0]?.emailAddress || "there"}>
      {children}
    </AppLayout>
  );
}
