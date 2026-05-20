"use client";
import { useState } from "react";

export default function TestToolsPage() {
  const [log, setLog] = useState([]);
  const [eventId, setEventId] = useState("evt-" + Date.now());

  function addLog(msg) {
    setLog((prev) => [
      { time: new Date().toLocaleTimeString(), msg },
      ...prev,
    ]);
  }

  async function callResetWebhook(sameId = false) {
    const id = sameId ? eventId : "evt-" + Date.now();
    if (!sameId) setEventId(id);
    try {
      const res = await fetch("/api/webhook/reset-quota", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: id,
          secret: "my-super-secret-webhook-key-123", // demo only; in real use, server-to-server
        }),
      });
      const data = await res.json();
      addLog(
        `Reset webhook (eventId=${id.slice(-6)}): ${
          data.duplicate ? "⚠️ Duplicate — ignored" : "✅ " + (data.message || "ok")
        }`
      );
    } catch (e) {
      addLog("❌ " + e.message);
    }
  }

  async function callBulkGenerate() {
    addLog("Generating 10 leads in parallel...");
    try {
      const res = await fetch("/api/webhook/generate-bulk", { method: "POST" });
      const data = await res.json();
      addLog(`✅ Created ${data.created}/10 leads`);
    } catch (e) {
      addLog("❌ " + e.message);
    }
  }

  return (
    <div className="py-6 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">🧪 Test Tools</h1>
      <p className="text-slate-400 mb-6">
        These tools simulate webhooks and concurrent traffic. Watch the dashboard
        update live as you click.
      </p>

      <div className="grid md:grid-cols-3 gap-3 mb-6">
        <button
          onClick={() => callResetWebhook(false)}
          className="bg-emerald-600 text-white p-4 rounded-xl shadow hover:bg-emerald-700"
        >
          💸 Reset Quota
          <div className="text-xs opacity-80 mt-1">new eventId</div>
        </button>

        <button
          onClick={() => callResetWebhook(true)}
          className="bg-amber-500 text-white p-4 rounded-xl shadow hover:bg-amber-600"
        >
          🔁 Replay Same Webhook
          <div className="text-xs opacity-80 mt-1">tests idempotency</div>
        </button>

        <button
          onClick={callBulkGenerate}
          className="bg-indigo-600 text-white p-4 rounded-xl shadow hover:bg-indigo-700"
        >
          ⚡ Generate 10 Leads
          <div className="text-xs opacity-80 mt-1">concurrency test</div>
        </button>
      </div>

      <div className="bg-slate-900 text-green-300 rounded-xl p-4 font-mono text-sm h-80 overflow-y-auto">
        {log.length === 0 && <p className="text-slate-400">// logs will appear here</p>}
        {log.map((l, i) => (
          <div key={i}>
            <span className="text-slate-500">[{l.time}]</span> {l.msg}
          </div>
        ))}
      </div>
    </div>
  );
}
