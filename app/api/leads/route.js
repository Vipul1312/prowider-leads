import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Lead from "@/models/Lead";
import { allocateLead } from "@/lib/allocator";
import { bus } from "@/lib/eventBus";

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    const { name, phone, city, serviceCode, description } = body;

    if (!name || !phone || !city || !serviceCode) {
      return NextResponse.json(
        { ok: false, error: "Missing required fields" },
        { status: 400 }
      );
    }
    if (!["S1", "S2", "S3"].includes(serviceCode)) {
      return NextResponse.json(
        { ok: false, error: "Invalid service" },
        { status: 400 }
      );
    }

    let lead;
    try {
      lead = await Lead.create({ name, phone, city, serviceCode, description });
    } catch (e) {
      if (e.code === 11000) {
        return NextResponse.json(
          { ok: false, error: "You already submitted this service with this phone." },
          { status: 409 }
        );
      }
      throw e;
    }

    const assignments = await allocateLead(lead);

    bus.emit("update", { type: "new-lead", leadId: lead._id.toString() });

    return NextResponse.json({
      ok: true,
      lead,
      assignments,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
