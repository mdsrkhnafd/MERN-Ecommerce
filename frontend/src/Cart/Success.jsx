import React, { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import "../CartStyles/Success.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageTitle from "../components/PageTitle";
import Loader from "../components/Loader";
import { useDispatch, useSelector } from "react-redux";
import {
  createOrder,
  removeError,
  removeSuccess,
} from "../features/order/orderSlice";
import { toast } from "react-toastify";
import { clearCart } from "../features/cart/cartSlice";

const Success = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [paymentLoading, setPaymentLoading] = useState(true);

  const [paymentData, setPaymentData] = useState({
    id: "",
    status: "",
  });

  const orderCreated = useRef(false);

  const { cartItems, shippingInfo } = useSelector((state) => state.cart);

  const { loading, success, error } = useSelector((state) => state.order);

  const dispatch = useDispatch();

  // 1. First Effect: Verify the payment and update paymentData state
  useEffect(() => {
    const verifyPayment = async () => {
      if (sessionId) {
        try {
          const { data } = await axios.get(
            `/api/v1/payment/session/${sessionId}`,
          );

          if (data.success) {
            setPaymentData({
              id: data.paymentIntentId,
              status: data.paymentStatus,
            });
          }

          setPaymentLoading(false);
        } catch (err) {
          console.error("Payment verification failed:", err);
          setPaymentLoading(false);
        }
      }
    };

    verifyPayment();
  }, [sessionId]);

  // 2. Second Effect: Create the order ONLY when paymentData.id is ready
  useEffect(() => {
    const createOrderData = async () => {
      if (!paymentData.id || cartItems.length === 0 || orderCreated.current)
        return;

      orderCreated.current = true;

      try {
        const orderItem = JSON.parse(sessionStorage.getItem("orderItem"));

        if (!orderItem) return;

        const orderData = {
          shippingInfo: {
            address: shippingInfo.address,
            city: shippingInfo.city,
            state: shippingInfo.state,
            country: shippingInfo.country,
            pinCode: shippingInfo.pinCode,
            phoneNo: shippingInfo.phoneNumber,
          },

          orderItems: cartItems.map((item) => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
            product: item.product,
          })),

          paymentInfo: {
            id: paymentData.id,
            status: paymentData.status,
          },

          itemPrice: orderItem.subTotal,
          taxPrice: orderItem.tax,
          shippingPrice: orderItem.shippingCharges,
          totalPrice: orderItem.total,
        };

        console.log("Sending Order Data:", orderData);

        await dispatch(createOrder(orderData)).unwrap();

        sessionStorage.removeItem("orderItem");
      } catch (error) {
        console.log("Order Creation Error", error.message);

        toast.error(error.message || "Order creation failed.");

        orderCreated.current = false;
      }
    };

    createOrderData();
  }, [dispatch, cartItems, shippingInfo, paymentData.id]);

  useEffect(() => {
    if (success) {
      toast.success("Order placed successfully.", {
        position: "top-center",
        autoClose: 3000,
      });

      dispatch(clearCart());
      localStorage.removeItem("shippingInfo");
      dispatch(removeSuccess());
    }
  }, [success, dispatch, clearCart]);

  useEffect(() => {
    if (error) {
      toast.error(error, {
        position: "top-center",
        autoClose: 3000,
      });

      dispatch(removeError());
    }
  }, [error, dispatch]);

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <>
          <PageTitle title="Payment Status" />
          <Navbar />

          <div className="status-container">
            <div className="status-card success">
              <div className="icon-wrapper">
                <i className="fa-solid fa-circle-check"></i>
              </div>

              <h1>{paymentLoading ? "Verifying..." : "Payment Successful!"}</h1>

              <p>
                Thank you for your purchase. Your order has been placed
                successfully.
              </p>

              {!paymentLoading && paymentData.id && (
                <div
                  style={{
                    marginTop: "15px",
                    fontSize: "0.9rem",
                    color: "#333",
                  }}
                >
                  <p>
                    <strong>Payment ID:</strong> {paymentData.id}
                  </p>

                  <p>
                    <strong>Status:</strong>{" "}
                    <span
                      style={{
                        color: "green",
                        fontWeight: "bold",
                        textTransform: "uppercase",
                      }}
                    >
                      {paymentData.status}
                    </span>
                  </p>
                </div>
              )}

              <Link to="/orders/user" className="status-btn">
                View My Orders
              </Link>
            </div>
          </div>

          <Footer />
        </>
      )}
    </>
  );
};

export default Success;
