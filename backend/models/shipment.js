
import mongoose from "mongoose";

const shipmentSchema = new mongoose.Schema({

applicationId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Application",
  required: true,
  unique: true
},
  trackingId: {
    type: String,
    required: true,
    unique: true
  },

  customerName: {
    type: String,
    required: true
  },

  mobile: {
    type: String,
    required: true
  },

  status: {
    type: String,
    enum: [
      "Registration",
      "Agreement",
      "NOC Activated",
      "Visiting Team",
      "Workspace Setup"
    ],
    default: "Registration"
  },

  timeline: [
    {
      status: {
        type: String,
        required: true
      },

      location: {
        type: String
      },

      date: {
        type: Date,
        default: Date.now
      }
    }
  ],

  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model("Shipment", shipmentSchema);
