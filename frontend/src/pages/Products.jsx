import React, { useEffect, useState } from "react";
import "../pageStyles/Products.css";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import PageTitle from "../components/PageTitle.jsx";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { getProducts, removeError } from "../features/products/productSlice.js";
import Loader from "../components/Loader.jsx";
import Product from "../components/Product.jsx";
import { useLocation, useNavigate } from "react-router-dom";
import NoProducts from "../components/NoProducts.jsx";
import Pagination from "../components/Pagination.jsx";

function Products() {
  const { loading, error, products, productCount, resultsPerPage, hasFetched } =
    useSelector((state) => state.product);
  const dispatch = useDispatch();

  // search params
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  // console.log(searchParams);
  const keyword = searchParams.get("keyword");
  const category = searchParams.get("category");
  const pageFromUrl = parseInt(searchParams.get("page"), 10) || 1;
  const [currentPage, setCurrentPage] = useState(pageFromUrl);
  const navigator = useNavigate();
  const categories = ["laptop", "mobile", "tv", "fruits", "glass"];
  // console.log(keyword);

  useEffect(() => {
    dispatch(getProducts({ keyword, page: pageFromUrl, category }));
  }, [dispatch, keyword, pageFromUrl, category]);

  useEffect(() => {
    if (error) {
      toast.error(error.message, {
        position: "top-center",
        autoClose: 3000,
      });
      dispatch(removeError());
    }
  }, [error, dispatch]);

  // Pagination
  const handlePageChange = (page) => {
    if (page !== pageFromUrl) {
      setCurrentPage(page);
      const newSearchParams = new URLSearchParams(location.search);
      if (page === 1) {
        newSearchParams.delete("page");
      } else {
        newSearchParams.set("page", page);
      }
      navigator(`?${newSearchParams.toString()}`);
    }
  };

  const handleCategoryClick = (category) => {
    const newSearchParams = new URLSearchParams(location.search);
    newSearchParams.set("category", category);
    newSearchParams.delete("page");
    navigator(`?${newSearchParams.toString()}`);
  };

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <>
          <PageTitle title="All Products" />
          <Navbar />
          <div className="products-layout">
            {/* Filter Section */}
            <div className="filter-section">
              <h3 className="filter-heading">CATEGORIES</h3>
              {/* Render Categories */}
              <ul>
                {categories.map((category) => (
                  <li
                    key={category}
                    onClick={() => handleCategoryClick(category)}
                  >
                    {category}
                  </li>
                ))}
              </ul>
            </div>
            {/* Product List */}
            <div className="products-section">
              {products.length > 0 ? (
                <div className="products-product-container">
                  {products &&
                    products.map((product) => (
                      <Product key={product._id} product={product} />
                    ))}
                </div>
              ) : hasFetched ? (
                <NoProducts keyword={keyword} />
              ) : (
                <Loader />
              )}

              {/* Pagination */}
              <Pagination
                currentPage={currentPage}
                onPageChange={handlePageChange}
                totalPages={Math.ceil(productCount / resultsPerPage)}
              />
            </div>
          </div>
          <Footer />
        </>
      )}
    </>
  );
}

export default Products;
