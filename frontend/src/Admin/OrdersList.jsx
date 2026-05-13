import React, { useEffect } from "react";
import "../AdminStyles/OrdersList.css";
import PageTitle from "../components/PageTitle";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import { Delete, Edit } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearMessage,
  deleteOrder,
  fetchAllOrders,
  removeError,
  removeSuccess,
} from "../features/admin/adminSlice";
import Loader from "../components/Loader";
import { toast } from "react-toastify";

function OrdersList() {
  const { orders, loading, error, success, message } = useSelector(
    (state) => state.admin,
  );
  //   console.log(orders);

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchAllOrders());
  }, [dispatch]);

  const handleDelete = (id) => {
    const isConfirm = window.confirm(
      "Are you sure you want to delete this order?",
    );

    if (!isConfirm) return;

    dispatch(deleteOrder(id));
  };
  useEffect(() => {
    if (error) {
      toast.error(error, { position: "top-center", autoClose: 3000 });
      dispatch(removeError());
    }
    if (success) {
      toast.success(message, { position: "top-center", autoClose: 3000 });
      dispatch(removeError());
    }
    dispatch(removeSuccess());
    dispatch(clearMessage());
    dispatch(fetchAllOrders());
  }, [dispatch, error, success, message]);

  if (orders && orders.length === 0) {
    return (
      <div className="no-orders">
        <p className="no-order-message">No Orders Found</p>
      </div>
    );
  }

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <>
          <PageTitle title="All Orders" />
          <Navbar />

          <div className="ordersList-container">
            <h1 className="ordersList-title">All Orders</h1>
            <div className="ordersList-table-container">
              <table className="ordersList-table">
                <thead>
                  <tr>
                    <th>Sl No</th>
                    <th>Order ID</th>
                    <th>Status</th>
                    <th>Total Price</th>
                    <th>Number Of Items</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders &&
                    orders.map((order, index) => (
                      <tr key={order._id}>
                        <td>{index + 1}</td>
                        <td>{order._id}</td>
                        <td
                          className={`order-status ${order.orderStatus.toLowerCase()}`}
                        >
                          {order.orderStatus}
                        </td>
                        <td>{order.totalPrice.toFixed(2)}/-</td>
                        <td>{order.orderItems.length}</td>
                        <td>
                          <Link to={`/admin/order/${order._id}`}>
                            <Edit className="action-icon order-icon" />
                          </Link>
                          <button
                            className="action-btn delete-icon"
                            onClick={() => handleDelete(order._id)}
                          >
                            <Delete />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          <Footer />
        </>
      )}
    </>
  );
}

export default OrdersList;
