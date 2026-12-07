import { Resend } from "resend";
import { render } from "@react-email/render";
import { WeeklyReportEmail } from "@/emails/WeeklyReport";

let _resend: Resend | null = null;
function getResend() {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY);
  return _resend;
}

export interface WeeklyReportEmailProps {
  userName: string;
  weekOf: string;
  coachingNarrative: string;
  overallCompletion?: number;
  bestHabit?: string;
}

export async function sendWeeklyReport(to: string, props: WeeklyReportEmailProps) {
  const resend = getResend();
  const html = await render(WeeklyReportEmail(props));

  return resend.emails.send({
    from: "BehaviorOS <reports@behavioros.app>",
    to,
    subject: `Your Weekly Behavior Report — ${props.weekOf}`,
    html,
  });
}
