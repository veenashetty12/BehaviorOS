import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AppLayout from "@/components/dashboard/AppLayout";

export const metadata = {
  title: "Analytics — BehaviorOS",
  description: "Deep insights into your behavior patterns.",
};

export default async function AnalyticsLayout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  return <AppLayout userName="there">{children}</AppLayout>;
}
