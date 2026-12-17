
import mongoose from "mongoose";

const bankSchema = new mongoose.Schema({

  bankName: {
    type: String,
    required: true
  },

  bankAccount: {
    type: String,
    required: true
  },

  ifsc: {
    type: String,
    required: true
  },

  branch: {
    type: String,
    required: true
  }

}, { timestamps: true });

export default mongoose.model("Bank", bankSchema);
