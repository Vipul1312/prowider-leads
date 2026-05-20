import Provider from "@/models/Provider";
import Assignment from "@/models/Assignment";
import RoundRobinState from "@/models/RoundRobinState";

const RULES = {
  S1: { mandatory: ["P1"], pool: ["P2", "P3", "P4"] },
  S2: { mandatory: ["P5"], pool: ["P6", "P7", "P8"] },
  S3: { mandatory: ["P1", "P4"], pool: ["P2", "P3", "P5", "P6", "P7", "P8"] },
};

const SLOTS_PER_LEAD = 3;

async function tryClaimProvider(providerCode) {
  const result = await Provider.findOneAndUpdate(
    {
      code: providerCode,
    
      $expr: { $lt: ["$leadsReceived", "$monthlyQuota"] },
    },
    { $inc: { leadsReceived: 1 } },
    { new: true }
  );
  return !!result; 
}

async function refundProvider(providerCode) {
  await Provider.updateOne(
    { code: providerCode, leadsReceived: { $gt: 0 } },
    { $inc: { leadsReceived: -1 } }
  );
}

export async function allocateLead(lead) {
  const rule = RULES[lead.serviceCode];
  if (!rule) throw new Error("Unknown service: " + lead.serviceCode);

  const assigned = []; 
  const assignedSet = new Set();

  for (const code of rule.mandatory) {
    if (assigned.length >= SLOTS_PER_LEAD) break;
    const ok = await tryClaimProvider(code);
    if (ok) {
      assigned.push({ code, reason: "mandatory" });
      assignedSet.add(code);
    }
    
  }

  const slotsLeft = SLOTS_PER_LEAD - assigned.length;
  if (slotsLeft > 0) {
    
    const pool = rule.pool.filter((p) => !assignedSet.has(p));

    const rrDoc = await RoundRobinState.findOneAndUpdate(
      { serviceCode: lead.serviceCode },
      { $inc: { pointer: slotsLeft } },
      { new: true, upsert: true }
    );

    let startIdx = (rrDoc.pointer - slotsLeft) % pool.length;
    if (startIdx < 0) startIdx += pool.length;

    let attempts = 0;
    let idx = startIdx;
    while (
      assigned.length < SLOTS_PER_LEAD &&
      attempts < pool.length * 2
    ) {
      const code = pool[idx % pool.length];
      if (!assignedSet.has(code)) {
        const ok = await tryClaimProvider(code);
        if (ok) {
          assigned.push({ code, reason: "fair" });
          assignedSet.add(code);
        }
      }
      idx++;
      attempts++;
    }
  }

  
  const created = [];
  for (const a of assigned) {
    try {
      const doc = await Assignment.create({
        leadId: lead._id,
        providerCode: a.code,
        serviceCode: lead.serviceCode,
        reason: a.reason,
      });
      created.push(doc);
    } catch (e) {
      // Duplicate? Refund and skip.
      if (e.code === 11000) {
        await refundProvider(a.code);
      } else {
        throw e;
      }
    }
  }

  return created;
}
