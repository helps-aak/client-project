
import express from "express";

import { adminProtect } from "../middleware/adminProtect.js";

import {
  getAllShipments,
  addShipment,
  updateShipment,
  deleteShipment
} from "../controllers/shipmentController.js";

import {
  getApplications,
  approveApplication,
  rejectApplication,
  deleteApplication
} from "../controllers/applicationsController.js";

import { uploadPdfToCloud } from "../config/cloudinary.js";

const router = express.Router();


// ==============================
// SHIPMENT ROUTES
// ==============================

// Get all shipments
router.get("/shipments", adminProtect, getAllShipments);

// Add new shipment
router.post("/shipments", adminProtect, addShipment);

// Update shipment and progress
router.put("/shipments/:id", adminProtect, updateShipment);

// Delete shipment
router.delete("/shipments/:id", adminProtect, deleteShipment);


// ==============================
// APPLICATION ROUTES
// ==============================

// Get all applications
router.get("/applications", adminProtect, getApplications);

// Approve application with PDF upload
router.patch(
  "/applications/:id/approve",
  adminProtect,
  uploadPdfToCloud.single("pdf"),
  approveApplication
);

// Reject application
router.patch(
  "/applications/:id/reject",
  adminProtect,
  rejectApplication
);

// Delete application
router.delete(
  "/applications/:id",
  adminProtect,
  deleteApplication
);


export default router;
