import express from "express";
import { verifyUserAuth } from "../middleware/userAuth.js";
import {
  processPayment,
  sendApiKey,
  getPaymentIntentById,
  getPaymentSession,
} from "../controllers/paymentController.js";
const router = express.Router();

router.post("/payment/process", verifyUserAuth, processPayment);
router.get("/payment/:id", verifyUserAuth, getPaymentIntentById); // Added this for your ID method
router.get("/getKey", verifyUserAuth, sendApiKey);
// Add this route to your existing router file
router.get("/payment/session/:id", verifyUserAuth, getPaymentSession);

export default router;
