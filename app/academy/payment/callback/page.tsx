import { Suspense } from "react";
import PaymentCallback from "@/components/academy/PaymentCallback";

export default function AcademyPaymentCallbackPage() {
  return <Suspense fallback={<main className="min-h-screen bg-forge" />}><PaymentCallback /></Suspense>;
}
