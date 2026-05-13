import React, { useState } from "react";
import "../CartStyles/Payment.css";
import PageTitle from "../components/PageTitle";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CheckoutPath from "./CheckoutPath";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";

function Payment() {
  const orderItem = JSON.parse(sessionStorage.getItem("orderItem"));
  const [loading, setLoading] = useState(false);

  const completePayment = async (amount) => {
    setLoading(true);
    try {
      // 1. Get the Stripe Checkout URL from backend
      const { data } = await axios.post("/api/v1/payment/process", { amount });

      // 2. Redirect the user to Stripe's official website
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      // Change this to see the actual error message from Stripe
      alert("Actual Error: " + error.response?.data?.error || error.message);
      setLoading(false);
    }
  };

  return (
    <>
      <PageTitle title="Payment Processing" />
      <Navbar />
      <CheckoutPath activePath={2} />
      <div className="payment-container">
        <Link to="/order/confirm" className="payment-go-back">
          Go Back
        </Link>

        {/* The CardElement is removed here because the payment occurs on the redirected Stripe page */}

        <button
          className="payment-btn"
          disabled={loading}
          onClick={() => completePayment(orderItem.total)}
        >
          {loading
            ? "Redirecting to Stripe..."
            : `Pay PKR ${orderItem.total}/-`}
        </button>
      </div>
      <Footer />
    </>
  );
}
export default Payment;
