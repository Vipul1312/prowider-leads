"use client";
import { useEffect, useState } from "react";

export default function DashboardPage() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);

  async function loadData() {
    try {
      const res = await fetch("/api/dashboard");
      const data = await res.json();
      if (data.ok) {
        setProviders(data.providers);
        setLastUpdate(new Date().toLocaleTimeString());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData(); 

    const es = new EventSource("/api/events");
    es.onmessage = (evt) => {
      loadData();
    };
    es.onerror = () => {
      console.log("SSE error, will retry");
    };

    const interval = setInterval(loadData, 10000);

    return () => {
      es.close();
      clearInterval(interval);
    };
  }, []);

  if (loading) return <p className="p-8">Loading...</p>;

  return (
    <div className="py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Provider Dashboard</h1>
        <span className="text-xs text-slate-500">
          🟢 Live • last update: {lastUpdate}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {providers.map((p) => {
          const pct = (p.leadsReceived / p.monthlyQuota) * 100;
          return (
            <div
              key={p.code}
              className="bg-grey border rounded-xl p-4 shadow-sm hover:shadow-md transition"
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-lg">{p.name}</h3>
                  <p className="text-xs text-slate-300">{p.code}</p>
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    p.remaining === 0
                      ? "bg-red-100 text-red-700"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  {p.remaining} left
                </span>
              </div>

              <div className="mb-3">
                <div className="flex justify-between text-xs mb-1">
                  <span>Quota usage</span>
                  <span>{p.leadsReceived}/{p.monthlyQuota}</span>
                </div>
                <div className="bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-indigo-500 h-2 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="border-t pt-2 mt-2">
                <p className="text-xs font-medium mb-1 text-slate-300">
                  Recent leads ({p.assignments.length})
                </p>
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {p.assignments.length === 0 && (
                    <p className="text-xs text-slate-300">No leads yet</p>
                  )}
                  {p.assignments.slice(0, 5).map((a) => (
                    <div
                      key={a._id}
                      className="text-xs bg-slate-50 p-2 rounded border"
                    >
                      <div className="font-bold text-red-800">
                        {a.lead?.name || "—"}{" "}
                        <span className="text-slate-700">({a.serviceCode})</span>
                      </div>
                      <div className="text-slate-950">
                        📞 {a.lead?.phone} • {a.lead?.city}
                      </div>
                      <span
                        className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] ${
                          a.reason === "mandatory"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {a.reason}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
