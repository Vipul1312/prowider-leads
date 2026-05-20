import mongoose from "mongoose";

const AssignmentSchema = new mongoose.Schema(
  {
    leadId: { type: mongoose.Schema.Types.ObjectId, ref: "Lead", required: true },
    providerCode: { type: String, required: true },
    serviceCode: { type: String, required: true },
    reason: { type: String, enum: ["mandatory", "fair"], required: true },
  },
  { timestamps: true }
);

AssignmentSchema.index({ leadId: 1, providerCode: 1 }, { unique: true });

export default mongoose.models.Assignment ||
  mongoose.model("Assignment", AssignmentSchema);
