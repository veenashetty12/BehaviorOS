import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AppLayout from "@/components/dashboard/AppLayout";

export const metadata = {
  title: "Habits — BehaviorOS",
  description: "Manage your habits to build and break.",
};

export default async function HabitsLayout({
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
