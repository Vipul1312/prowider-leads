import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Service from "@/models/Service";
import Provider from "@/models/Provider";
import RoundRobinState from "@/models/RoundRobinState";

export async function GET() {
  try {
    await connectDB();

    
    const services = [
      { code: "S1", name: "Service 1" },
      { code: "S2", name: "Service 2" },
      { code: "S3", name: "Service 3" },
    ];
    for (const s of services) {
      await Service.updateOne({ code: s.code }, { $set: s }, { upsert: true });
    }

    
    for (let i = 1; i <= 8; i++) {
      await Provider.updateOne(
        { code: `P${i}` },
        {
          $setOnInsert: {
            code: `P${i}`,
            name: `Provider ${i}`,
            monthlyQuota: 10,
            leadsReceived: 0,
          },
        },
        { upsert: true }
      );
    }

    for (const code of ["S1", "S2", "S3"]) {
      await RoundRobinState.updateOne(
        { serviceCode: code },
        { $setOnInsert: { serviceCode: code, pointer: 0 } },
        { upsert: true }
      );
    }

    return NextResponse.json({ ok: true, message: "Seed data inserted" });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
