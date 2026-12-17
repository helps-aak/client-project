
import express from "express";

import {
  addBank,
  getBanks,
  updateBank,
  deleteBank
} from "../controllers/bankController.js";

const router = express.Router();

router.post("/add", addBank);

router.get("/", getBanks);

router.put("/update/:id", updateBank);

router.delete("/delete/:id", deleteBank);

export default router;
