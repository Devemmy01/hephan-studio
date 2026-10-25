import type { Metadata } from "next";
import { CreatorEarningsRoute } from "@/components/academy/dashboard/CreatorEarningsRoute";

export const metadata: Metadata = { title: "Earnings" };
export const dynamic = "force-dynamic";

export default function StudioEarningsPage() {
  return <CreatorEarningsRoute />;
}
