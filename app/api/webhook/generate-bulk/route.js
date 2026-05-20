import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Lead from "@/models/Lead";
import { allocateLead } from "@/lib/allocator";
import { bus } from "@/lib/eventBus";

export async function POST() {
  try {
    await connectDB();

    const services = ["S1", "S2", "S3"];
    const stamp = Date.now();

    const leadJobs = Array.from({ length: 10 }, (_, i) => {
      const svc = services[i % 3];
      return {
        name: `Test User ${stamp}-${i}`,
        phone: `9${(stamp + i).toString().slice(-9)}`, 
        city: "Test City",
        serviceCode: svc,
        description: "Bulk test lead",
      };
    });

    const results = await Promise.allSettled(
      leadJobs.map(async (data) => {
        const lead = await Lead.create(data);
        const assignments = await allocateLead(lead);
        return { lead, assignments };
      })
    );

    bus.emit("update", { type: "bulk-generated" });

    const created = results.filter((r) => r.status === "fulfilled").length;
    return NextResponse.json({
      ok: true,
      created,
      total: 10,
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
