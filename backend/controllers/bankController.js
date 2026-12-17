
import Bank from "../models/bankDetail.js";

// Add Bank
export const addBank = async (req, res) => {
  try {
    const { bankName, bankAccount, ifsc, branch } = req.body;

    const bank = await Bank.create({
      bankName,
      bankAccount,
      ifsc,
      branch
    });

    res.status(201).json({
      success: true,
      message: "Bank details added successfully",
      bank
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Get All Banks
export const getBanks = async (req, res) => {
  try {
    const banks = await Bank.find();

    res.status(200).json({
      success: true,
      banks
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Update Bank
export const updateBank = async (req, res) => {
  try {
    const { id } = req.params;

    const bank = await Bank.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!bank) {
      return res.status(404).json({
        success: false,
        message: "Bank not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Bank details updated successfully",
      bank
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Delete Bank
export const deleteBank = async (req, res) => {
  try {
    const { id } = req.params;

    const bank = await Bank.findByIdAndDelete(id);

    if (!bank) {
      return res.status(404).json({
        success: false,
        message: "Bank not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Bank details deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
