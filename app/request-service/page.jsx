"use client";
import { useState } from "react";

export default function RequestServicePage() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    city: "",
    serviceCode: "S1",
    description: "",
  });
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.ok) {
        setStatus({ type: "error", msg: data.error });
      } else {
        const provs = data.assignments.map((a) => a.providerCode).join(", ");
        setStatus({
          type: "success",
          msg: `Lead created! Assigned to: ${provs}`,
        });
        setForm({ ...form, name: "", phone: "", city: "", description: "" });
      }
    } catch (err) {
      setStatus({ type: "error", msg: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Request a Service</h1>

      <form
        onSubmit={onSubmit}
        className="bg-grey border rounded-xl p-6 space-y-4 shadow-sm"
      >
        <div>
          <label className="block text-sm font-medium mb-1">Name</label>
          <input
            name="name"
            value={form.name}
            onChange={onChange}
            required
            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-300 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Phone Number</label>
          <input
            name="phone"
            value={form.phone}
            onChange={onChange}
            required
            pattern="[0-9]{10}"
            placeholder="10 digit number"
            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-300 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">City</label>
          <input
            name="city"
            value={form.city}
            onChange={onChange}
            required
            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-300 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Service Type</label>
          <select
            name="serviceCode"
            value={form.serviceCode}
            onChange={onChange}
            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-300 outline-none"
          >
            <option className="text-slate-800" value="S1">Service 1</option>
            <option className="text-slate-800" value="S2">Service 2</option>
            <option className="text-slate-800" value="S3">Service 3</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={onChange}
            rows={3}
            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-300 outline-none"
          />
        </div>

        <button
          disabled={loading}
          className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? "Submitting..." : "Submit Enquiry"}
        </button>

        {status && (
          <div
            className={`p-3 rounded-lg text-sm ${
              status.type === "success"
                ? "bg-green-50 text-green-700 border border-green-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {status.msg}
          </div>
        )}
      </form>
    </div>
  );
}
