import React, { useEffect, useState } from "react";
import "../pageStyles/ProductDetails.css";
import PageTitle from "../components/PageTitle.jsx";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import Loader from "../components/Loader.jsx";
import Rating from "../components/Rating";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  getProductDetails,
  removeError,
  createReview,
  removeSuccess,
} from "../features/products/productSlice.js";
import { addItemsToCart, removeMessage } from "../features/cart/cartSlice.js";

function ProductDetails() {
  const [userRating, setUserRating] = useState(0);
  const [comment, setComment] = useState("");
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const handleRatingChange = (newRating) => {
    setUserRating(newRating);
    console.log(`Rating change to: ${newRating}`);
  };

  const { loading, error, product, reviewSuccess, reviewLoading } = useSelector(
    (state) => state.product,
  );
  const {
    loading: cartLoading,
    error: cartError,
    cartItems,
    success,
    message,
  } = useSelector((state) => state.cart);
  console.log(cartItems);

  const dispatch = useDispatch();
  const { id } = useParams();

  const decreaseQuantity = () => {
    if (quantity <= 1) {
      toast.error("Quantity cannot be less than 1", {
        position: "top-center",
        autoClose: 3000,
      });
      dispatch(removeError());
      return;
    }
    setQuantity(quantity - 1);
  };

  const increaseQuantity = () => {
    if (product.stock <= quantity) {
      toast.error(`Only ${product.stock} items available in stock`, {
        position: "top-center",
        autoClose: 3000,
      });
      dispatch(removeError());
      return;
    }
    setQuantity(quantity + 1);
  };

  useEffect(() => {
    if (id) dispatch(getProductDetails(id));

    return () => {
      dispatch(removeError());
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (error) {
      toast.error(error.message, {
        position: "top-center",
        autoClose: 3000,
      });
      dispatch(removeError());
    }
    if (cartError) {
      toast.error(cartError.message, {
        position: "top-center",
        autoClose: 3000,
      });
    }
  }, [error, cartError, dispatch]);

  useEffect(() => {
    if (success) {
      toast.success(message, {
        position: "top-center",
        autoClose: 3000,
      });
      dispatch(removeMessage());
    }
  }, [success, message, dispatch]);

  // Add to cart handler
  const addToCart = () => {
    dispatch(addItemsToCart({ id, quantity }));
  };

  // Submit review handler
  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!userRating)
      return toast.error("Please select a rating", {
        position: "top-center",
        autoClose: 3000,
      });

    dispatch(createReview({ rating: userRating, comment, productId: id }));
  };

  useEffect(() => {
    if (reviewSuccess) {
      toast.success("Review submitted successfully", {
        position: "top-center",
        autoClose: 3000,
      });
      setUserRating(0);
      setComment("");
      dispatch(removeSuccess());
      dispatch(getProductDetails(id));
    }
  }, [reviewSuccess, id, dispatch]);

  useEffect(() => {
    if (product && product.images && product.images.length > 0) {
      setSelectedImage(product.images[0].url);
    }
  }, [product]);

  return (
    <>
      {loading ? (
        <Loader />
      ) : product ? (
        <>
          <PageTitle title={`${product.name} - Details`} />
          <Navbar />

          <div className="product-details-container">
            <div className="product-detail-container">
              {/* Product details Image */}
              <div className="product-detail-image">
                <img
                  src={selectedImage}
                  alt={product.name}
                  className="product-detail-image"
                />
                {product.images.length > 1 && (
                  <div className="product-thumbnails">
                    {product.images.map((image, index) => (
                      <img
                        key={index}
                        src={image.url}
                        alt={`Thumbnail ${index + 1}`}
                        className="thumbnail-image"
                        onClick={() => setSelectedImage(image.url)}
                      />
                    ))}
                  </div>
                )}
              </div>
              {/* Product details Info */}
              <div className="product-info">
                <h2>{product.name}</h2>
                <p className="product-description">{product.description}</p>
                <p className="product-price">Price : {product.price}/-</p>
                <div className="product-rating">
                  <Rating value={product.ratings} disable={true} />
                  <span className="productCardSpan">
                    ({product.numOfReviews}{" "}
                    {product.numOfReviews === 1 ? "Review" : "Reviews"})
                  </span>
                </div>
                <div className="stock-status">
                  <span
                    className={product.stock > 0 ? "in-stock" : "out-of-stock"}
                  >
                    {product.stock > 0
                      ? `In Stock (${product.stock} Available)`
                      : "Out of Stock"}
                  </span>
                </div>

                {product.stock > 0 && (
                  <>
                    <div className="quantity-controls">
                      <span className="quantity-label">Quantity:</span>
                      <button
                        className="quantity-button"
                        onClick={decreaseQuantity}
                      >
                        -
                      </button>
                      <input
                        type="text"
                        value={quantity}
                        className="quantity-value"
                        readOnly
                      />
                      <button
                        className="quantity-button"
                        onClick={increaseQuantity}
                      >
                        +
                      </button>
                    </div>
                    <button
                      className="add-to-cart-btn"
                      onClick={addToCart}
                      disabled={cartLoading}
                    >
                      {cartLoading ? "Adding..." : "Add to Cart"}
                    </button>
                  </>
                )}

                <form className="review-form" onSubmit={handleReviewSubmit}>
                  <h3>Write a Review</h3>
                  <Rating
                    value={0}
                    disable={false}
                    onRatingChange={handleRatingChange}
                  />
                  <textarea
                    className="review-input"
                    placeholder="Write your review here..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  ></textarea>
                  <button
                    className="submit-review-btn"
                    disabled={reviewLoading}
                  >
                    {reviewLoading ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              </div>
            </div>
            {/* Reviews section */}
            <div className="reviews-container">
              <h3>Customer Reviews</h3>
              {product.reviews && product.reviews.length > 0 ? (
                <div className="reviews-section">
                  {product.reviews.map((review) => (
                    <div className="review-item" key={review._id}>
                      <div className="review-header">
                        <Rating value={review.rating} disable={true} />
                      </div>

                      <p className="review-comment">{review.comment}</p>

                      <p className="review-name">By : {review.name}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-reviews">
                  No reviews yet. Be the first to review this product!
                </p>
              )}
            </div>
          </div>

          <Footer />
        </>
      ) : (
        <PageTitle title="Product Details" />
      )}
    </>
  );
}

export default ProductDetails;
