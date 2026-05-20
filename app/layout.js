import "./globals.css";

export const metadata = {
  title: "Prowider - Lead Distribution",
  description: "Mini lead distribution system",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 min-h-screen">
        <nav className="bg-white border-b shadow-sm sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            <a href="/" className="font-bold text-xl text-indigo-600">
              ⚡ Prowider
            </a>
            <div className="flex gap-4 text-md font-medium">
              <a href="/request-service" className="hover:text-indigo-600 text-amber-700">Request Service</a>
              <a href="/dashboard" className="hover:text-indigo-600 text-amber-700">Dashboard</a>
              <a href="/test-tools" className="hover:text-indigo-600 text-amber-700">Test Tools</a>
            </div>
          </div>
        </nav>
        <main className="max-w-6xl mx-auto p-4">{children}</main>
      </body>
    </html>
  );
}
