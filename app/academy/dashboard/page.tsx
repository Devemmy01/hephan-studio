import type { Metadata } from "next";
import StudentDashboard from "@/components/academy/StudentDashboard";

export const metadata: Metadata = {
  title: { absolute: "Dashboard | Hephan Academy" },
  description:
    "Hephan Academy student dashboard for enrolled courses, assignments, quizzes, progress, certificates, XP, and diamonds.",
};

export const dynamic = "force-dynamic";

export default function AcademyDashboardPage() {
  return <StudentDashboard />;
}
