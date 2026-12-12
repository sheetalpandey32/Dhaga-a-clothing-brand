import AdminGuard from "@/src/components/admin/AdminShell";

export const instant = false;

export default function AdminLayout({ children }) {
  
  return <AdminGuard>{children}</AdminGuard>;
}