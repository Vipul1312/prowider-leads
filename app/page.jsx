export default function Home() {
  return (
    <div className="text-center py-20">
      <h1 className="text-5xl font-bold text-indigo-600 mb-4">
        Prowider Mini Lead System
      </h1>
      <p className="text-slate-400 max-w-xl mx-auto mb-8">
        A small system that takes customer enquiries and fairly distributes them
        to service providers in real-time.
      </p>
      <div className="flex gap-4 justify-center flex-wrap">
        <a
          href="/request-service"
          className="bg-indigo-600 text-white px-6 py-3 rounded-lg shadow hover:bg-indigo-700"
        >
          📝 Submit a Request
        </a>
        <a
          href="/dashboard"
          className="bg-emerald-500 border px-6 py-3 rounded-lg shadow hover:bg-emerald-600"
        >
          📊 Provider Dashboard
        </a>
        <a
          href="/test-tools"
          className="bg-amber-500 text-white px-6 py-3 rounded-lg shadow hover:bg-amber-600"
        >
          🧪 Test Tools
        </a>
      </div>

      <div className="mt-12 bg-white border rounded-xl p-6 max-w-2xl mx-auto text-left ">
        <h2 className="font-bold text-xl mb-2 text-orange-600">Setup (first time only)</h2>
        <p className="text-sm text-slate-700 mb-2">
          After deploying, hit this endpoint once to insert seed data:
        </p>
        <code className="bg-slate-800 px-3 py-1 rounded text-sm">GET /api/seed</code>
      </div>
    </div>
  );
}
