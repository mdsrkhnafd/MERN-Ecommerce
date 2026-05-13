import React, { useEffect } from "react";
import { getProducts, removeError } from "../features/products/productSlice.js";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar.jsx";
import Product from "../components/Product";
import ImageSlider from "../components/ImageSlider";
import "../pageStyles/Home.css";
import PageTitle from "../components/PageTitle.jsx";
import Loader from "../components/Loader.jsx";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

function Home() {
  const { products, productCount, loading, error } = useSelector(
    (state) => state.product,
  );
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getProducts({ keyword: "" }));
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error.message, {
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
          <PageTitle title="Home-My Websites" />
          <Navbar />
          <ImageSlider />
          <div className="home-container">
            <h2 className="home-heading">Trending Now</h2>
            <div className="home-product-container">
              {products &&
                products.map((product) => (
                  <Product key={product._id} product={product} />
                ))}
            </div>
          </div>
          <Footer />
        </>
      )}
    </>
  );
}

export default Home;
