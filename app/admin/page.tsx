"use client";

import AuthGuard from "@/components/admin/AuthGuard";
import AdminLayout from "@/components/admin/AdminLayout";

export default function AdminPage() {
  return (
    <AuthGuard>
      <AdminLayout />
    </AuthGuard>
  );
}
