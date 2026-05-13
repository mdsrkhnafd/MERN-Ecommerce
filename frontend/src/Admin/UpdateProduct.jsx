import React, { useState, useEffect } from "react";
import "../AdminStyles/UpdateProduct.css";
import Navbar from "../components/Navbar";
import PageTitle from "../components/PageTitle";
import Footer from "../components/Footer";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import Loader from "../components/Loader";
import { toast } from "react-toastify";
import {
  removeError,
  removeSuccess,
  updateProduct,
} from "../features/admin/adminSlice";
import { getProductDetails } from "../features/products/productSlice.js";

function UpdateProduct() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("");
  const [image, setImage] = useState([]);
  const [oldImage, setOldImage] = useState([]);
  const [imagePreview, setImagePreview] = useState([]);

  const { product } = useSelector((state) => state.product);
  const { loading, error, success } = useSelector((state) => state.admin);
  console.log(`Product ${product}`);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { updateId } = useParams();

  const categories = [
    "mobile",
    "jacket",
    "headphones",
    "shirt",
    "dress",
    "tv",
    "laptop",
    "pant",
    "glass",
    "watch",
    "bag",
    "shoes",
    "jewellery",
    "accessories",
  ];

  useEffect(() => {
    dispatch(getProductDetails(updateId));
  }, [dispatch, updateId]);

  useEffect(() => {
    if (product) {
      setName(product.name);
      setPrice(product.price);
      setDescription(product.description);
      setCategory(product.category);
      setStock(product.stock);
      setOldImage(product.images);
    }
  }, [product]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);

    // clear previous selected images
    setImage([]);
    setImagePreview([]);
    // setOldImage([]);

    files.forEach((file) => {
      const reader = new FileReader();

      reader.onload = () => {
        if (reader.readyState === 2) {
          // preview images
          setImagePreview((old) => [...old, reader.result]);

          // old images for backend
          //   setOldImage((old) => [...old, reader.result]);

          // actual images for backend
          setImage((old) => [...old, reader.result]);
        }
      };

      reader.readAsDataURL(file);
    });
  };

  const handleUpdateSubmit = (e) => {
    e.preventDefault();
    const myForm = new FormData();

    myForm.append("name", name);
    myForm.append("price", price);
    myForm.append("description", description);
    myForm.append("category", category);
    myForm.append("stock", stock);

    image.forEach((img) => {
      myForm.append("images", img);
    });

    dispatch(updateProduct({ id: updateId, formData: myForm }));
  };

  useEffect(() => {
    if (success) {
      toast.success("Product updated successfully", {
        position: "top-center",
        autoClose: 3000,
      });
      dispatch(removeSuccess());
      navigate("/admin/products");
    }
    if (error) {
      toast.error(error, {
        position: "top-center",
        autoClose: 3000,
      });
      dispatch(removeError());
    }
  }, [success, error, dispatch, navigate]);

  return (
    <>
      <PageTitle title="Update Product" />
      <Navbar />

      <div className="update-product-wrapper">
        <h1 className="update-product-title">Update Product</h1>
        <form
          className="update-product-form"
          encType="multipart/form-data"
          onSubmit={handleUpdateSubmit}
        >
          <label htmlFor="name">Product Name</label>
          <input
            type="text"
            id="name"
            name="name"
            className="update-product-input"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label htmlFor="price">Product Price</label>
          <input
            type="number"
            id="price"
            name="price"
            className="update-product-input"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />

          <label htmlFor="description">Product Description</label>
          <textarea
            id="description"
            name="description"
            className="update-product-textarea"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <label htmlFor="category">Product Category</label>
          <select
            name="category"
            id="category"
            className="update-product-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Choose a Category</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <label htmlFor="stock">Product Stock</label>
          <input
            type="number"
            id="stock"
            name="stock"
            className="update-product-input"
            required
            value={stock}
            onChange={(e) => setStock(e.target.value)}
          />

          <label htmlFor="image">Product Image</label>
          <div className="update-product-file-wrapper">
            <input
              type="file"
              accept="image/*"
              name="image"
              multiple
              className="update-product-file-input"
              onChange={handleImageChange}
            />
          </div>

          <div className="update-product-preview-wrapper">
            {imagePreview.map((item, index) => (
              <img
                src={item}
                key={index}
                alt="Product Preview"
                className="update-product-preview-image"
              />
            ))}
          </div>
          <div className="update-product-old-images-wrapper">
            {oldImage.map((item, index) => (
              <img
                src={item.url}
                key={index}
                alt="Old Product Preview"
                className="update-product-old-image"
              />
            ))}
          </div>

          <button type="submit" className="update-product-submit-btn">
            {loading ? "Updating..." : "Update Product"}
          </button>
        </form>
      </div>

      <Footer />
    </>
  );
}

export default UpdateProduct;
