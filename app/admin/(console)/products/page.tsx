import type { Metadata } from "next";
import Link from "next/link";
import { formatMoney } from "@/components/admin/AdminCharts";
import ProductMonitor, { type ProductMetric, type ProductStackEntry } from "@/components/admin/studio/ProductMonitor";
import { PageHeader, buttonClass } from "@/components/admin/ui";
import { getAdminAnalytics } from "@/lib/admin-analytics";
import connectDB from "@/lib/mongodb";
import { listProducts } from "@/lib/products";
import { listStack } from "@/lib/stack";
import { STACK_CATEGORY_IDS } from "@/lib/stack-constants";
import Post from "@/models/Post";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Products | Admin" };

const n = (value: number) => value.toLocaleString("en-GB");

async function liveMetrics(): Promise<Record<string, ProductMetric[]>> {
  try {
    await connectDB();
    const [analytics, posts] = await Promise.all([getAdminAnalytics(30), Post.countDocuments({ published: true })]);
    const revenue = analytics.revenue.map((row) => formatMoney(row.totalCents, row.currency)).join(" · ") || "—";
    return {
      website: [
        { label: "Journal posts", value: n(posts), href: "/admin/posts" },
        { label: "Subscribers", value: n(analytics.site.subscribers), href: "/admin/subscribers" },
        { label: "Inquiries, 30d", value: n(analytics.site.inquiriesInRange), href: "/admin/inquiries?status=all" },
      ],
      academy: [
        { label: "Learners", value: n(analytics.learners.total), href: "/admin/academy" },
        { label: "Active, 7d", value: n(analytics.learners.activeLast7) },
        { label: "New, 30d", value: `+${n(analytics.learners.newInRange)}` },
        { label: "Enrollments", value: n(analytics.enrollments.total), href: "/admin/academy" },
        { label: "Marketplace", value: `${n(analytics.marketplace.publishedCourses)} courses`, href: "/admin/marketplace" },
        { label: "Revenue, 30d", value: revenue },
      ],
    };
  } catch (error) {
    console.error("[admin products] metrics", error);
    return {};
  }
}

/** What each product is built on, services first. */
async function stacks(): Promise<Record<string, ProductStackEntry[]>> {
  try {
    const items = await listStack({ status: { $ne: "retired" } });
    const byProduct: Record<string, ProductStackEntry[]> = {};
    const order = (category: string) => STACK_CATEGORY_IDS.indexOf(category as (typeof STACK_CATEGORY_IDS)[number]);
    const sorted = [...items].sort(
      (a, b) => Number(a.kind === "technology") - Number(b.kind === "technology") || order(a.category) - order(b.category),
    );
    for (const item of sorted) {
      for (const id of item.productIds) (byProduct[id] ??= []).push({ id: item.id, name: item.name, kind: item.kind, envMissing: item.envMissing.length > 0 });
    }
    return byProduct;
  } catch (error) {
    console.error("[admin products] stack", error);
    return {};
  }
}

export default async function ProductsPage() {
  const [products, metrics, stackByProduct] = await Promise.all([listProducts(), liveMetrics(), stacks()]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Products"
        title="Products"
        description="Everything Hephan runs: whether it's answering, how fast, and the numbers that matter for the ones built in this codebase."
        actions={
          <Link href="/admin/system" className={buttonClass.secondary}>
            System health
          </Link>
        }
      />
      <ProductMonitor products={products} metrics={metrics} stacks={stackByProduct} />
      <p className="text-xs leading-5 text-white/40">
        Checks run when you open this page (if the last one is over 10 minutes old) or press Check now. For round-the-clock alerts,
        point a free monitor such as UptimeRobot at <code className="text-white/60">/api/health</code> on the live site.
      </p>
    </div>
  );
}
