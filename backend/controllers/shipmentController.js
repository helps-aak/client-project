
import Shipment from "../models/shipment.js";

// ADD SHIPMENT (ADMIN)
export const addShipment = async (req, res) => {
  try {
    const shipment = await Shipment.create({
      ...req.body,
      timeline: [
        {
          status: req.body.status || "Registration",
          location: req.body.location || "",
          date: new Date()
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: "Shipment Added Successfully",
      shipment
    });

  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};


// GET ALL SHIPMENTS (ADMIN)
export const getAllShipments = async (req, res) => {
  try {
    const shipments = await Shipment.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      shipments
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};


// UPDATE SHIPMENT (ADMIN)
export const updateShipment = async (req, res) => {
  try {
    const { id } = req.params;
    const { location, ...updateData } = req.body;

    const shipment = await Shipment.findById(id);

    if (!shipment) {
      return res.status(404).json({
        success: false,
        message: "Shipment Not Found"
      });
    }

    // Check whether status has changed
    const statusChanged =
      updateData.status &&
      updateData.status !== shipment.status;

    // Update shipment fields
    Object.assign(shipment, updateData);

    // Add new timeline entry when status changes
    if (statusChanged) {
      shipment.timeline.push({
        status: updateData.status,
        location: location || "",
        date: new Date()
      });
    }

    await shipment.save();

    res.status(200).json({
      success: true,
      message: "Shipment Updated Successfully",
      shipment
    });

  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};


// TRACK SHIPMENT (USER)
export const trackShipment = async (req, res) => {
  try {
    const shipment = await Shipment.findOne({
      trackingId: req.params.trackingId
    });

    if (!shipment) {
      return res.status(404).json({
        message: "Tracking ID Not Found"
      });
    }

    res.status(200).json({
      trackingId: shipment.trackingId,
      customerName: shipment.customerName,
      status: shipment.status,
      timeline: shipment.timeline,
      pickupAddress: shipment.pickupAddress,
      deliveryAddress: shipment.deliveryAddress,
      productDetails: shipment.productDetails
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// CHECK STATUS (USER)
export const checkStatus = async (req, res) => {
  try {
    const { mobile, approval } = req.body;

    const shipment = await Shipment.findOne({
      mobile,
      trackingId: approval
    });

    if (!shipment) {
      return res.status(404).json({
        message: "No Record Found"
      });
    }

    res.status(200).json({
      customerName: shipment.customerName,
      mobile: shipment.mobile,
      trackingId: shipment.trackingId,
      status: shipment.status,
      timeline: shipment.timeline,
      deliveryAddress: shipment.deliveryAddress,
      pickupAddress: shipment.pickupAddress
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};


// DELETE SHIPMENT (ADMIN)
export const deleteShipment = async (req, res) => {
  try {
    const shipment = await Shipment.findByIdAndDelete(req.params.id);

    if (!shipment) {
      return res.status(404).json({
        message: "Shipment Not Found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Shipment Deleted Successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// GET SINGLE SHIPMENT BY TRACKING ID (USER)
export const getShipments = async (req, res) => {
  try {
    const shipment = await Shipment.findOne({
      trackingId: req.params.id
    });

    if (!shipment) {
      return res.status(404).json({
        message: "Shipment Not Found"
      });
    }

    res.status(200).json(shipment);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
