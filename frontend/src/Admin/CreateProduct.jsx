import React, { useEffect, useState } from "react";
import "../AdminStyles/CreateProduct.css";
import Navbar from "../components/Navbar";
import PageTitle from "../components/PageTitle";
import Footer from "../components/Footer";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import {
  createProduct,
  removeError,
  removeSuccess,
} from "../features/admin/adminSlice";
import Loader from "../components/Loader";
import { toast } from "react-toastify";

function CreateProduct() {
  const { loading, error, success } = useSelector((state) => state.admin);
  const dispatch = useDispatch();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("");
  const [image, setImage] = useState([]);
  const [imagePreview, setImagePreview] = useState([]);

  const categories = [
    "glass",
    "mobile",
    "shirt",
    "dress",
    "tv",
    "laptop",
    "pant",
  ];

  const createProductSumbit = (e) => {
    e.preventDefault();

    // const myForm = new FormData();

    // myForm.set("name", name);
    // myForm.set("price", price);
    // myForm.set("description", description);
    // myForm.set("category", category);
    // myForm.set("stock", stock);

    // image.forEach((img) => {
    //   myForm.append("images", img);
    // });
    const myForm = {
      name,
      price,
      description,
      category,
      stock,
      images: image,
    };

    dispatch(createProduct(myForm));
  };

  const createProductImage = (e) => {
    const files = Array.from(e.target.files);
    setImage([]);
    setImagePreview([]);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.readyState === 2) {
          setImagePreview((old) => [...old, reader.result]);
          setImage((old) => [...old, reader.result]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  useEffect(() => {
    if (error) {
      toast.error(error, {
        position: "top-center",
        autoClose: 3000,
      });

      dispatch(removeError());
    }

    if (success) {
      toast.success("Product Created Successfully", {
        position: "top-center",
        autoClose: 3000,
      });

      setName("");
      setPrice("");
      setDescription("");
      setCategory("");
      setStock("");
      setImage([]);
      setImagePreview([]);

      dispatch(removeSuccess());
    }
  }, [dispatch, error, success]);

  return (
    <>
      <PageTitle title="Create Product" />
      <Navbar />

      <div className="create-product-container">
        <h1 className="form-title">Create Product</h1>
        <form
          className="product-form"
          encType="multipart/form-data"
          onSubmit={createProductSumbit}
        >
          <input
            type="text"
            placeholder="Enter Product Name"
            className="form-input"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="number"
            placeholder="Enter Product Price"
            className="form-input"
            name="price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Enter Product Description"
            className="form-input"
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
          <select
            className="form-select"
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          >
            <option value="">Choose a Category</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Enter Product Stock"
            className="form-input"
            name="stock"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            required
          />
          <div className="file-input-container">
            <input
              type="file"
              accept="image/*"
              className="form-input-file"
              multiple
              name="image"
              onChange={createProductImage}
            />
          </div>

          <div className="image-preview-container">
            {imagePreview.map((img, index) => (
              <img
                src={img}
                alt="Product Preview"
                className="image-preview"
                key={index}
              />
            ))}
          </div>

          <button className="submit-btn">
            {loading ? "Creating Product..." : "Create"}
          </button>
        </form>
      </div>

      <Footer />
    </>
  );
}

export default CreateProduct;
