import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import ReduxProvider from "@/components/ReduxProvider";
import CartDrawer from "@/components/CartDrawer";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ThreadShop",
  description: "Simple cloth ecommerce",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-gray-50 text-gray-900">
        <AuthProvider>
          <ReduxProvider>
            {children}
            <CartDrawer />
          </ReduxProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
