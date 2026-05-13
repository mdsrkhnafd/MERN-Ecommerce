import handleAsyncError from "../middleware/handleAsyncError.js";
import Stripe from "stripe";
import dotenv from "dotenv";

// 1. Load config immediately
dotenv.config({ path: "./backend/config/config.env" });

// 2. Initialize Stripe with Secret Key (sk_...)
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const processPayment = handleAsyncError(async (req, res) => {
  try {
    const amountInPaisa = Math.round(req.body.amount * 100);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "pkr",
            product_data: { name: "ShopEasy Order" },
            unit_amount: amountInPaisa,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `http://localhost:5173/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `http://localhost:5173/cancel`,
    });

    res.status(200).json({ url: session.url }); // Send the Stripe website URL
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export const getPaymentIntentById = handleAsyncError(async (req, res) => {
  try {
    const { id } = req.params;
    const paymentIntent = await stripe.paymentIntents.retrieve(id);
    res.status(200).json(paymentIntent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export const sendApiKey = handleAsyncError(async (req, res) => {
  res.status(200).json({
    success: true,
    // Send the Publishable Key (pk_...) to the frontend
    stripeApiKey: process.env.STRIPE_API_KEY,
  });
});

// payment verification route (optional, can be used for webhook verification or client-side confirmation)
// backend/controllers/paymentController.js

export const getPaymentSession = handleAsyncError(async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.params.id);

    // Check if the payment is actually successful
    const isPaid = session.payment_status === "paid";
    const isComplete = session.status === "complete";

    if (isPaid || isComplete) {
      res.status(200).json({
        success: true,
        paymentIntentId: session.payment_intent,
        paymentStatus: session.payment_status,
        checkoutStatus: session.status,
      });
    } else {
      res.status(400).json({
        success: false,
        message: "Payment not completed yet.",
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
