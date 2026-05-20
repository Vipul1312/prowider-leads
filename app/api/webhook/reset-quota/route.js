import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Provider from "@/models/Provider";
import WebhookLog from "@/models/WebhookLog";
import { bus } from "@/lib/eventBus";

export async function POST(req) {
  try {
    await connectDB();

    const body = await req.json().catch(() => ({}));
    const { eventId, secret } = body;

    if (secret !== process.env.WEBHOOK_SECRET) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    if (!eventId) {
      return NextResponse.json(
        { ok: false, error: "eventId is required" },
        { status: 400 }
      );
    }

    try {
      await WebhookLog.create({ eventId, type: "reset-quota" });
    } catch (e) {
      if (e.code === 11000) {
        return NextResponse.json({
          ok: true,
          duplicate: true,
          message: "Already processed (idempotent)",
        });
      }
      throw e;
    }

    await Provider.updateMany({}, { $set: { leadsReceived: 0 } });

    bus.emit("update", { type: "quota-reset" });

    return NextResponse.json({ ok: true, message: "Quota reset for all providers" });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
