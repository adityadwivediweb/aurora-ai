import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata = { title: "Aurora AI", description: "Your personal intelligence ecosystem" };

// Wraps every page, so the sidebar is written only once.
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen lg:flex">
        <Sidebar />
        <main className="mx-auto w-full max-w-5xl space-y-5 p-4 sm:p-8">{children}</main>
      </body>
    </html>
  );
}
