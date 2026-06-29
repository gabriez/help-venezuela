"use client";

import dynamic from "next/dynamic";
import AuthGuard from "@/components/admin/AuthGuard";

const AdminLayout = dynamic(() => import("@/components/admin/AdminLayout"), {
  ssr: false,
});

export default function AdminPageClient() {
  return (
    <AuthGuard>
      <AdminLayout />
    </AuthGuard>
  );
}
