import Application from "../models/applications.js";
import { sendMail } from "../utils/sendMail.js";
import Shipment from "../models/shipment.js";
import { randomUUID } from "crypto";


// POST : user apply
export const applyApplications = async (req, res) => {
  try {
    const applications = await Application.create(req.body);

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      data: applications,
    });
  } catch (error) {
    console.error("applyApplications error:", error);
    res.status(500).json({
      message: "Server error while submitting application",
    });
  }
};

// GET : admin fetch all applications
export const getApplications = async (req, res) => {
  try {
    const applications = await Application.find();

    res.status(200).json({
      success: true,
      data: applications,
    });
  } catch (error) {
    console.error("getApplications error:", error);
    res
      .status(500)
      .json({ message: "Server error while fetching applications" });
  }
};

export const approveApplication = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.file) {
      return res.status(400).json({
        message: "Approval PDF is required"
      });
    }

    const {
      approvalNumber,
      fatherName,
      documentNo,
      location
    } = req.body;

    // Find application
    const application = await Application.findById(id);

    if (!application) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    // Check existing shipment
    let shipment = await Shipment.findOne({
      applicationId: application._id
    });

    // Update application
    application.status = "Approved";
    application.approvalNumber = approvalNumber;
    application.approvalPdf = req.file.path;
    application.fatherName = fatherName;
    application.documentNo = documentNo;
    application.location = location;

    await application.save();

    // Create shipment only if it doesn't exist
    if (!shipment) {

      const trackingId = `EXP-${randomUUID()
        .slice(0, 8)
        .toUpperCase()}`;

      shipment = await Shipment.create({
        applicationId: application._id,

        trackingId,

        customerName: application.fullName,

        mobile: application.mobile,

        status: "Registration",

        timeline: [
          {
            status: "Registration",
            location: location || application.city,
            date: new Date()
          }
        ]
      });
    }

    // Send approval email
    if (application.email) {
      sendMail({
        to: application.email,
        subject: "Application Approved",
        html: `
          <h2>Hello ${application.fullName}</h2>
          <p>Your application has been approved.</p>
          <p><b>Approval Number:</b> ${approvalNumber}</p>
          <p><b>Tracking ID:</b> ${shipment.trackingId}</p>
        `
      }).catch(console.error);
    }

    return res.status(200).json({
      success: true,
      message: "Application approved and shipment created successfully",

      application,

      shipment
    });

  } catch (err) {
    console.error("APPROVE ERROR:", err);

    return res.status(500).json({
      message: err.message
    });
  }
};

export const checkApplicationStatus = async (req, res) => {
  try {
    const { approval, mobile } = req.body;

    // Find application
    const app = await Application.findOne({
      approvalNumber: approval,
      mobile: mobile,
    }).lean();

    if (!app) {
      return res.status(404).json({
        success: false,
        message: "No Application Found",
      });
    }

    // Find shipment using application ID
    const shipment = await Shipment.findOne({
      applicationId: app._id,
    }).lean();

    return res.status(200).json({
      success: true,
      ...app,
      shipment: shipment || null,
    });

  } catch (err) {
    console.error("checkApplicationStatus error:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const rejectApplication = async (req, res) => {
  const updated = await Application.findByIdAndUpdate(
    req.params.id,
    { status: "Rejected" },
    { new: true }
  );
  res.json(updated);
};

export const deleteApplication = async (req, res) => {
  await Application.findByIdAndDelete(req.params.id);
  res.json({ message: "Application deleted" });
};