import React from "react";
import { Link } from "react-router-dom";
import "../CartStyles/Cancel.css";

const Cancel = () => {
  return (
    <div className="status-container">
      <div className="status-card cancel">
        <div className="icon-wrapper">
          <i className="fa-solid fa-circle-xmark"></i>
        </div>
        <h1>Payment Cancelled</h1>
        <p>
          Something went wrong with the payment process. No charges were made.
        </p>
        <div className="btn-group">
          <Link to="/cart" className="status-btn secondary">
            Return to Cart
          </Link>
          <Link to="/process/payment" className="status-btn">
            Try Again
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Cancel;
