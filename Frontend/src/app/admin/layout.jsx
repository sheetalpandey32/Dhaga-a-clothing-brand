import { Suspense } from "react";
import AdminGuard from "@/src/components/admin/AdminShell";

export const instant = false;

export default function AdminLayout({ children }) {
  
  // the guard reads the URL, which is only known in the browser on /edit/[id]
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}