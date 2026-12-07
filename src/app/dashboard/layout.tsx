import type { Metadata } from "next";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AppLayout from "@/components/dashboard/AppLayout";

export const metadata: Metadata = {
  title: "Dashboard — BehaviorOS",
  description: "Your daily behavior command center.",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  return (
    <AppLayout userName={user.firstName || user.emailAddresses[0]?.emailAddress || "there"}>
      {children}
    </AppLayout>
  );
}
