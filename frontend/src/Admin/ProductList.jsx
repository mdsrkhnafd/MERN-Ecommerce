import React, { useEffect } from "react";
import "../AdminStyles/ProductsList.css";
import Navbar from "../components/Navbar";
import PageTitle from "../components/PageTitle";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import { Delete, Edit } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteProduct,
  fetchAdminProducts,
  removeError,
  removeProductOptimistic,
} from "../features/admin/adminSlice";
import Loader from "../components/Loader";
import { toast } from "react-toastify";

function ProductList() {
  const { loading, error, products } = useSelector((state) => state.admin);

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchAdminProducts());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error, {
        position: "top-center",
        autoClose: 3000,
      });

      dispatch(removeError());
    }
  }, [error, dispatch]);

  const handleDelete = (productId) => {
    const isConfirm = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!isConfirm) return;

    // Optimistic UI
    dispatch(removeProductOptimistic(productId));

    dispatch(deleteProduct(productId))
      .unwrap()
      .then(() => {
        toast.success("Product deleted successfully", {
          position: "top-center",
          autoClose: 3000,
        });
      })
      .catch(() => {
        toast.error("Delete failed", {
          position: "top-center",
          autoClose: 3000,
        });

        // restore products
        dispatch(fetchAdminProducts());
      });
  };

  // Loader first
  if (loading) {
    return <Loader />;
  }

  // Empty products
  if (!products || products.length === 0) {
    return (
      <>
        <PageTitle title="All Products" />
        <Navbar />

        <div className="product-list-container">
          <h1 className="product-list-title">Admin Products</h1>

          <p className="no-admin-products">No products found</p>
        </div>

        <Footer />
      </>
    );
  }

  return (
    <>
      <PageTitle title="All Products" />
      <Navbar />

      <div className="product-list-container">
        <h1 className="product-list-title">All Products</h1>

        <table className="product-table">
          <thead>
            <tr>
              <th>SI No</th>
              <th>Product Image</th>
              <th>Product Name</th>
              <th>Price</th>
              <th>Ratings</th>
              <th>Category</th>
              <th>Stock</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {products.map((product, index) => (
              <tr key={product._id}>
                <td>{index + 1}</td>

                <td>
                  <img
                    src={product.images[0]?.url}
                    alt={product.name}
                    className="admin-product-image"
                  />
                </td>

                <td>{product.name}</td>

                <td>${product.price}</td>

                <td>{product.ratings}</td>

                <td>{product.category}</td>

                <td>{product.stock}</td>

                <td>{new Date(product.createdAt).toLocaleString()}</td>

                <td>
                  <Link
                    to={`/admin/product/${product._id}`}
                    className="action-icon edit-icon"
                  >
                    <Edit />
                  </Link>

                  <button
                    className="action-icon delete-icon"
                    onClick={() => handleDelete(product._id)}
                  >
                    <Delete />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Footer />
    </>
  );
}

export default ProductList;
