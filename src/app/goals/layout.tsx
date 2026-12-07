import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AppLayout from "@/components/dashboard/AppLayout";

export const metadata = {
  title: "Goals — BehaviorOS",
  description: "Connect your habits to outcome-driven goals.",
};

export default async function GoalsLayout({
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
