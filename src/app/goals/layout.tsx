import { auth } from "@clerk/nextjs/server";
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
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  return <AppLayout userName="there">{children}</AppLayout>;
}
