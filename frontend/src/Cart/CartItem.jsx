import React, { useState, useEffect, use } from "react";
import "../CartStyles/Cart.css";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import {
  addItemsToCart,
  removeError,
  removeItemFromCart,
  removeMessage,
} from "../features/cart/cartSlice";

function CartItem({ item }) {
  const { success, error, loading, message, cartItems } = useSelector(
    (state) => state.cart,
  );
  const dispatch = useDispatch();
  const [quantity, setQuantity] = useState(item.quantity);

  const decreaseQuantity = () => {
    // Handle decrease quantity logic here
    if (item.quantity <= 1) {
      toast.error("Quantity cannot be less than 1!", {
        position: "top-center",
        autoClose: 3000,
      });
      return;
    }
    setQuantity(quantity - 1);
  };

  const increaseQuantity = () => {
    // Handle increase quantity logic here
    if (item.stock <= quantity) {
      toast.error("Cannot exceed available stock!", {
        position: "top-center",
        autoClose: 3000,
      });
      return;
    }
    setQuantity(quantity + 1);
  };
  const handleUpdate = () => {
    // Handle update logic here
    if (loading) return;
    if (quantity !== item.quantity) {
      dispatch(addItemsToCart({ id: item.product, quantity }));
    }
  };

  useEffect(() => {
    if (error) {
      toast.error(error, {
        position: "top-center",
        autoClose: 3000,
      });
      dispatch(removeError());
    }
  }, [dispatch, error]);

  useEffect(() => {
    if (success) {
      toast.success(message, {
        position: "top-center",
        autoClose: 3000,
        toastId: "cart-update",
      });
      dispatch(removeMessage());
    }
  }, [dispatch, success, message]);

  const handleRemove = () => {
    // Handle remove logic here
    if (loading) return;
    dispatch(removeItemFromCart(item.product));
    toast.success("Item removed from cart successfully", {
      position: "top-center",
      autoClose: 3000,
    });
  };

  return (
    <div className="cart-item">
      {/* Item Info */}
      <div className="item-info">
        <img src={item.image} alt={item.name} className="item-image" />
        <div className="item-details">
          <h3 className="item-name">{item.name}</h3>
          <p className="item-quantity">
            <strong>Price : </strong>
            {item.price.toFixed(2)}/-
          </p>
          <p className="item-quantity">
            <strong>Quantity : </strong>
            {item.quantity}
          </p>
        </div>
      </div>
      {/* Quantity */}
      <div className="quantity-controls">
        <button
          className="quantity-button decrease-btn"
          onClick={decreaseQuantity}
        >
          -
        </button>
        <input
          type="text"
          value={quantity}
          className="quantity-input"
          readOnly
          min={1}
        />
        <button
          className="quantity-button increase-btn"
          onClick={increaseQuantity}
        >
          +
        </button>
      </div>
      {/* Item Total */}
      <div className="item-total">
        <span className="item-total-price">
          {(item.price * item.quantity).toFixed(2)}/-
        </span>
      </div>
      {/* Action */}
      <div className="item-actions">
        <button
          className="update-item-btn"
          onClick={handleUpdate}
          disabled={loading || quantity === item.quantity}
        >
          {loading ? "Updating..." : "Update"}
        </button>
        <button
          className="remove-item-btn"
          onClick={handleRemove}
          disabled={loading}
        >
          Remove
        </button>
      </div>
    </div>
  );
}

export default CartItem;
