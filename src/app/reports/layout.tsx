import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AppLayout from "@/components/dashboard/AppLayout";

export const metadata = {
  title: "AI Reports — BehaviorOS",
  description: "Weekly AI-generated behavior reports.",
};

export default async function ReportsLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  return (
    <AppLayout userName={user.firstName || user.emailAddresses[0]?.emailAddress || "there"}>
      {children}
    </AppLayout>
  );
}
