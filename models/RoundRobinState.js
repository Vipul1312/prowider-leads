import mongoose from "mongoose";

const RoundRobinStateSchema = new mongoose.Schema({
  serviceCode: { type: String, required: true, unique: true },
  pointer: { type: Number, default: 0 },
});

export default mongoose.models.RoundRobinState ||
  mongoose.model("RoundRobinState", RoundRobinStateSchema);
