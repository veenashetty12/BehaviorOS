import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AppLayout from "@/components/dashboard/AppLayout";

export const metadata = {
  title: "AI Reports — BehaviorOS",
  description: "Weekly AI-generated behavior reports.",
};

export default async function ReportsLayout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  return <AppLayout userName="there">{children}</AppLayout>;
}
