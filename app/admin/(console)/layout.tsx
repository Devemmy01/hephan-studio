import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import AdminNav from "./AdminNav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Middleware already sends signed-out visitors to /admin/login, which lives
  // outside this group so the console shell renders fresh after signing in.
  const session = await getServerSession(authOptions);

  return (
    <div className="min-h-[100svh] bg-forge font-sans text-white">
      <AdminNav user={session?.user} />
      <main className="lg:pl-72">
        <div className="mx-auto max-w-[1500px] px-4 py-7 sm:px-7 sm:py-9 xl:px-10 xl:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}
