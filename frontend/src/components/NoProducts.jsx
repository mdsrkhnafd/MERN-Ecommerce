import React from "react";
import "../componentStyles/NoProducts.css";

function NoProducts({ keyword }) {
  return (
    <div className="no-products-content">
      <div className="no-products-icon">⚠️</div>
      <h3 className="no-products-title">No Products Found</h3>
      <p className="no-products-message">
        {keyword
          ? `We couldn't find any products for "${keyword}". Try using a different keyword or browse our complete catelog.`
          : "No products are available at the moment. Please check back later."}
      </p>
    </div>
  );
}

export default NoProducts;
