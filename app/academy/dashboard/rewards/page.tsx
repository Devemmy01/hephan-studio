import type { Metadata } from "next";
import StudentDashboard from "@/components/academy/StudentDashboard";

export const metadata: Metadata = { title: "Rewards | Hephan Academy" };
export const dynamic = "force-dynamic";

export default function AcademyRewardsPage() {
  return <StudentDashboard />;
}
