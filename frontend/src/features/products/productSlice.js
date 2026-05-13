import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// 1. Get all products
export const getProducts = createAsyncThunk(
  "product/getProducts",
  async ({ keyword, page = 1, category }, { rejectWithValue }) => {
    try {
      let link = "/api/v1/products?page=" + page;
      if (keyword) {
        link += `&keyword=${encodeURIComponent(keyword)}`;
      }
      if (category) {
        link += `&category=${category}`;
      }

      // const link = keyword
      //   ? `/api/v1/products?keyword=${encodeURIComponent(keyword)}&page=${page}`
      //   : `/api/v1/products?page=${page}`;
      // const link = "/api/v1/products";
      const { data } = await axios.get(link);
      // console.log(`Response : ${data}`);

      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "An error occurred");
    }
  },
);

// 2. Get single product details by ID
export const getProductDetails = createAsyncThunk(
  "product/getProductDetails",
  async (id, { rejectWithValue }) => {
    try {
      // console.log("Fetching product with ID:", id, "URL:", link);
      const { data } = await axios.get(`/api/v1/product/${id}`);
      // console.log("API Response:", data);

      return data;
    } catch (error) {
      console.log("API Error:", error);
      return rejectWithValue(error.response?.data || "An error occurred");
    }
  },
);

// 3. Submit a review
export const createReview = createAsyncThunk(
  "product/createReview",
  async ({ rating, comment, productId }, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
        },
      };
      const { data } = await axios.put(
        `/api/v1/review`,
        { rating, comment, productId },
        config,
      );
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "An error occurred");
    }
  },
);

const productSlice = createSlice({
  name: "product",
  initialState: {
    products: [],
    productCount: 0,
    loading: false,
    hasFetched: false,
    error: null,
    product: null,
    resultsPerPage: 4,
    totalPages: 0,
    // currentPage: 1,
    reviewSuccess: false,
    reviewLoading: false,
  },
  reducers: {
    removeError: (state) => {
      state.error = null;
    },
    removeSuccess: (state) => {
      state.reviewSuccess = false;
    },
  },
  extraReducers: (builder) => {
    // Get all products
    builder
      .addCase(getProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProducts.fulfilled, (state, action) => {
        console.log("Fulfilled action payload", action.payload);

        state.loading = false;
        state.hasFetched = true;
        state.products = action.payload.products;
        state.productCount = action.payload.productCount;
        state.resultsPerPage = action.payload.resultsPerPage;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(getProducts.rejected, (state, action) => {
        state.loading = false;
        state.hasFetched = true;
        state.error = action.payload || "Something went wrong";
        // Reset products on error if wrong search keyword
        state.products = [];
      });

    // Get single product details by ID
    builder
      .addCase(getProductDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProductDetails.fulfilled, (state, action) => {
        // console.log("Fulfilled action payload", action.payload);
        state.loading = false;
        state.product = action.payload.product;
      })
      .addCase(getProductDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Something went wrong";
      });

    // Create Review
    builder
      .addCase(createReview.pending, (state) => {
        state.reviewLoading = true;
        state.error = null;
      })
      .addCase(createReview.fulfilled, (state, action) => {
        state.reviewLoading = false;
        state.reviewSuccess = true;
      })
      .addCase(createReview.rejected, (state, action) => {
        state.reviewLoading = false;
        state.error = action.payload || "Something went wrong";
      });
  },
});

export const { removeError, removeSuccess } = productSlice.actions;
export default productSlice.reducer;
