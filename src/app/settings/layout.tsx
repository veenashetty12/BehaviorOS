import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AppLayout from "@/components/dashboard/AppLayout";

export const metadata = {
  title: "Settings — BehaviorOS",
  description: "Manage your account and preferences.",
};

export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  return <AppLayout userName="there">{children}</AppLayout>;
}
