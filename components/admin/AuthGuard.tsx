"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/AppContext";
import { ROUTES } from "@/lib/constants";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
	const { isAuthenticated } = useApp();
	const router = useRouter();

	useEffect(() => {
		if (!isAuthenticated) {
			router.replace(ROUTES.adminLogin);
		}
	}, [isAuthenticated, router]);

	if (!isAuthenticated) return null;

	return <>{children}</>;
}
