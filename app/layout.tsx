import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Sora } from "next/font/google";
import { AppProvider } from "@/lib/AppContext";
import "./globals.css";

const inter = Inter({
	variable: "--font-inter",
	subsets: ["latin"],
	display: "swap",
});

const sora = Sora({
	variable: "--font-sora",
	subsets: ["latin"],
	display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
	variable: "--font-jetbrains-mono",
	subsets: ["latin"],
	display: "swap",
});

export const metadata: Metadata = {
  title: "Refugios y Ayuda Ven",
  description:
    "Red de emergencia ciudadana para Venezuela — mapa localizador de refugios, hospitales, centros de acopio y solicitudes de ayuda.",
  manifest: "/manifest.json",
  themeColor: "#0f0f12",
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-title": "Ayuda Ven",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html
			lang="es"
			data-scroll-behavior="auto"
			className={`${inter.variable} ${sora.variable} ${jetbrainsMono.variable} h-dvh overflow-hidden`}
		>
			<body className="h-dvh overflow-hidden relative flex flex-col">
				<AppProvider>{children}</AppProvider>
			</body>
		</html>
	);
}
