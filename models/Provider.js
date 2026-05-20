import mongoose from "mongoose";

const ProviderSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  monthlyQuota: { type: Number, default: 10 },
  leadsReceived: { type: Number, default: 0 },
});

export default mongoose.models.Provider || mongoose.model("Provider", ProviderSchema);
