import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Provider from "@/models/Provider";
import Assignment from "@/models/Assignment";
import Lead from "@/models/Lead";

export async function GET() {
  try {
    await connectDB();
    const providers = await Provider.find().sort({ code: 1 }).lean();

    const data = await Promise.all(
      providers.map(async (p) => {
        const assignments = await Assignment.find({ providerCode: p.code })
          .sort({ createdAt: -1 })
          .lean();

        const leadIds = assignments.map((a) => a.leadId);
        const leads = await Lead.find({ _id: { $in: leadIds } }).lean();
        const leadMap = Object.fromEntries(leads.map((l) => [l._id.toString(), l]));

        const enriched = assignments.map((a) => ({
          ...a,
          lead: leadMap[a.leadId.toString()] || null,
        }));

        return {
          code: p.code,
          name: p.name,
          monthlyQuota: p.monthlyQuota,
          leadsReceived: p.leadsReceived,
          remaining: p.monthlyQuota - p.leadsReceived,
          assignments: enriched,
        };
      })
    );

    return NextResponse.json({ ok: true, providers: data });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
