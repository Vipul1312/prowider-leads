import mongoose from "mongoose";

const LeadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    city: { type: String, required: true },
    serviceCode: { type: String, required: true }, 
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

LeadSchema.index({ phone: 1, serviceCode: 1 }, { unique: true });

export default mongoose.models.Lead || mongoose.model("Lead", LeadSchema);
