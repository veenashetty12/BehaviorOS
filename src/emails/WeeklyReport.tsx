import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

interface WeeklyReportEmailProps {
  userName: string;
  weekOf: string;
  coachingNarrative: string;
  overallCompletion?: number;
  bestHabit?: string;
}

export function WeeklyReportEmail({
  userName = "Member",
  weekOf,
  coachingNarrative,
  overallCompletion,
  bestHabit,
}: WeeklyReportEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Your weekly behavior intelligence report from BehaviorOS</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={logo}>BehaviorOS</Heading>
          <Hr style={hr} />
          <Heading as="h2" style={heading}>
            Weekly Report — {weekOf}
          </Heading>
          <Text style={text}>Hi {userName},</Text>

          {overallCompletion != null && (
            <Section style={statBox}>
              <Text style={statLabel}>OVERALL COMPLETION</Text>
              <Text style={statValue}>{overallCompletion}%</Text>
              {bestHabit && <Text style={statSub}>Best habit: {bestHabit}</Text>}
            </Section>
          )}

          <Hr style={hr} />

          <Heading as="h3" style={sectionHeading}>AI Coaching Insight</Heading>
          {coachingNarrative ? (
            <Text style={text}>{coachingNarrative}</Text>
          ) : (
            <Text style={text}>
              Keep tracking your habits — your personalized insights will appear here once you have
              more data.
            </Text>
          )}

          <Hr style={hr} />

          <Text style={footer}>
            BehaviorOS · Behavior Intelligence Platform · Unsubscribe
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default WeeklyReportEmail;

const main = {
  backgroundColor: "#090a12",
  fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

const container = {
  margin: "0 auto",
  padding: "32px 24px",
  maxWidth: "560px",
};

const logo = {
  color: "#6366f1",
  fontSize: "24px",
  fontWeight: "700",
  margin: "0 0 16px",
};

const heading = {
  color: "#f8fafc",
  fontSize: "20px",
  fontWeight: "600",
  margin: "16px 0",
};

const sectionHeading = {
  color: "#a5b4fc",
  fontSize: "14px",
  fontWeight: "600",
  letterSpacing: "0.1em",
  textTransform: "uppercase" as const,
  margin: "16px 0 8px",
};

const text = {
  color: "#cbd5e1",
  fontSize: "15px",
  lineHeight: "1.6",
  margin: "0 0 16px",
};

const statBox = {
  backgroundColor: "#1e1f2e",
  borderRadius: "8px",
  padding: "16px 20px",
  margin: "16px 0",
};

const statLabel = {
  color: "#64748b",
  fontSize: "11px",
  fontWeight: "600",
  letterSpacing: "0.1em",
  textTransform: "uppercase" as const,
  margin: "0 0 4px",
};

const statValue = {
  color: "#f8fafc",
  fontSize: "32px",
  fontWeight: "700",
  margin: "0 0 4px",
};

const statSub = {
  color: "#94a3b8",
  fontSize: "13px",
  margin: "0",
};

const hr = {
  borderColor: "#1e293b",
  margin: "24px 0",
};

const footer = {
  color: "#475569",
  fontSize: "12px",
  textAlign: "center" as const,
};
