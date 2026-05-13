import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Create a new product
export const createProduct = createAsyncThunk(
  "admin/createProduct",
  async (productData, { rejectWithValue }) => {
    try {
      const { data } = await axios.post(
        "/api/v1/admin/product/create",
        productData,
      );

      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Product creation failed");
    }
  },
);

// Fetch all products
export const fetchAdminProducts = createAsyncThunk(
  "admin/fetchAdminProducts",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get("/api/v1/admin/products");

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Error while fetching products",
      );
    }
  },
);

// Update product
export const updateProduct = createAsyncThunk(
  "admin/updateProduct",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const { data } = await axios.put(`/api/v1/admin/product/${id}`, formData);

      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Product update failed");
    }
  },
);

// Delete product
export const deleteProduct = createAsyncThunk(
  "admin/deleteProduct",
  async (productId, { rejectWithValue }) => {
    try {
      const { data } = await axios.delete(`/api/v1/admin/product/${productId}`);

      return { data };
    } catch (error) {
      return rejectWithValue(error.response?.data || "Product delete failed");
    }
  },
);

// Fetch all users
export const fetchUsers = createAsyncThunk(
  "admin/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get("/api/v1/admin/users");

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Error while fetching users",
      );
    }
  },
);

// Get Single User
export const getSingleUser = createAsyncThunk(
  "admin/getSingleUser",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axios.get(`/api/v1/admin/user/${id}`);

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Error while fetching single user",
      );
    }
  },
);

// update user role
export const updateUserRole = createAsyncThunk(
  "admin/updateUserRole",
  async ({ userId, role }, { rejectWithValue }) => {
    try {
      const { data } = await axios.put(`/api/v1/admin/user/${userId}`, {
        role,
      });

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Error while updating user role",
      );
    }
  },
);

// Delete user profile
export const deleteUser = createAsyncThunk(
  "admin/deleteUser",
  async (userId, { rejectWithValue }) => {
    try {
      const { data } = await axios.delete(`/api/v1/admin/user/${userId}`);

      return { data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Error while deleting user",
      );
    }
  },
);

// Fetch all orders
export const fetchAllOrders = createAsyncThunk(
  "admin/fetchAllOrders",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get("/api/v1/admin/orders");

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Error while fetching orders",
      );
    }
  },
);

// Delete order
export const deleteOrder = createAsyncThunk(
  "admin/deleteOrder",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axios.delete(`/api/v1/admin/order/${id}`);

      return { data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Error while deleting order",
      );
    }
  },
);

// Update order status
export const updateOrderStatus = createAsyncThunk(
  "admin/updateOrderStatus",
  async ({ orderId, status }, { rejectWithValue }) => {
    try {
      const { data } = await axios.put(`/api/v1/admin/order/${orderId}`, {
        status,
      });

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Error while updating order status",
      );
    }
  },
);

// fetch all reviews
export const fetchProductReviews = createAsyncThunk(
  "admin/fetchProductReviews",
  async (productId, { rejectWithValue }) => {
    try {
      const { data } = await axios.get(`/api/v1/admin/reviews?id=${productId}`);

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Error while fetching product reviews",
      );
    }
  },
);

// delete review
export const deleteReview = createAsyncThunk(
  "admin/deleteReview",
  async ({ productId, reviewId }, { rejectWithValue }) => {
    try {
      const { data } = await axios.delete(
        `/api/v1/admin/reviews?productId=${productId}&id=${reviewId}`,
      );

      return { data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Error while deleting review",
      );
    }
  },
);

const adminSlice = createSlice({
  name: "admin",

  initialState: {
    products: [],
    success: false,
    loading: false,
    error: null,
    product: {},
    deleteLoading: false,
    // ✅ ADDED
    deletedProduct: null,
    users: [],
    user: {},
    // for delete user message
    message: null,
    orders: [],
    totalAmount: 0,
    order: {},
    reviews: [],
  },

  reducers: {
    removeError: (state) => {
      state.error = null;
    },

    removeSuccess: (state) => {
      state.success = false;
    },
    clearMessage: (state) => {
      state.message = null;
    },

    // ✅ ADDED
    removeProductOptimistic: (state, action) => {
      // backup deleted product
      state.deletedProduct = state.products.find(
        (product) => product._id === action.payload,
      );

      // instantly remove from UI
      state.products = state.products.filter(
        (product) => product._id !== action.payload,
      );
    },

    // ✅ ADDED
    restoreDeletedProduct: (state) => {
      if (state.deletedProduct) {
        state.products.unshift(state.deletedProduct);
        state.deletedProduct = null;
      }
    },
  },

  extraReducers: (builder) => {
    // Create product
    builder.addCase(createProduct.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(createProduct.fulfilled, (state, action) => {
      state.loading = false;
      state.success = true;

      state.products.push(action.payload.product);
    });

    builder.addCase(createProduct.rejected, (state, action) => {
      state.loading = false;

      state.error = action.payload?.message || "Product creation failed";
    });

    // Fetch all products
    builder.addCase(fetchAdminProducts.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(fetchAdminProducts.fulfilled, (state, action) => {
      state.loading = false;

      state.products = action.payload.products;
    });

    builder.addCase(fetchAdminProducts.rejected, (state, action) => {
      state.loading = false;

      state.error = action.payload?.message || "Error while fetching products";
    });

    // Update product
    builder.addCase(updateProduct.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(updateProduct.fulfilled, (state, action) => {
      state.loading = false;

      state.success = action.payload.success;

      state.product = action.payload.product;
    });

    builder.addCase(updateProduct.rejected, (state, action) => {
      state.loading = false;

      state.error = action.payload?.message || "Product update failed";
    });

    // ✅ DELETE PRODUCT
    builder.addCase(deleteProduct.pending, (state) => {
      state.deleteLoading = true;
      state.error = null;
    });

    // ✅ SUCCESS
    builder.addCase(deleteProduct.fulfilled, (state) => {
      state.deleteLoading = false;

      // clear backup
      state.deletedProduct = null;
    });

    // ✅ FAILED
    builder.addCase(deleteProduct.rejected, (state, action) => {
      state.deleteLoading = false;

      // restore deleted product
      if (state.deletedProduct) {
        state.products.unshift(state.deletedProduct);

        state.deletedProduct = null;
      }

      state.error = action.payload?.message || "Product delete failed";
    });

    // Fetch all users
    builder.addCase(fetchUsers.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(fetchUsers.fulfilled, (state, action) => {
      state.loading = false;

      state.users = action.payload.users;
    });

    builder.addCase(fetchUsers.rejected, (state, action) => {
      state.loading = false;

      state.error = action.payload?.message || "Error while fetching users";
    });

    // Fetch single user
    builder.addCase(getSingleUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(getSingleUser.fulfilled, (state, action) => {
      state.loading = false;

      state.user = action.payload.user;
    });

    builder.addCase(getSingleUser.rejected, (state, action) => {
      state.loading = false;

      state.error =
        action.payload?.message || "Error while fetching single user";
    });

    // Update user
    builder.addCase(updateUserRole.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(updateUserRole.fulfilled, (state, action) => {
      state.loading = false;

      state.success = action.payload.success;

      // state.user = action.payload.user;
    });

    builder.addCase(updateUserRole.rejected, (state, action) => {
      state.loading = false;

      state.error = action.payload?.message || "Error while updating user role";
    });

    // Delete user
    builder.addCase(deleteUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(deleteUser.fulfilled, (state, action) => {
      state.loading = false;
      state.success = action.payload.success;
      state.message = action.payload.message;
    });

    builder.addCase(deleteUser.rejected, (state, action) => {
      state.loading = false;

      state.error = action.payload?.message || "Error while deleting user";
    });

    // fetch all orders
    builder.addCase(fetchAllOrders.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(fetchAllOrders.fulfilled, (state, action) => {
      state.loading = false;
      state.totalAmount = action.payload.totalAmount;
      state.orders = action.payload.orders;
    });

    builder.addCase(fetchAllOrders.rejected, (state, action) => {
      state.loading = false;

      state.error = action.payload?.message || "Error while fetching orders";
    });

    // delete order
    builder.addCase(deleteOrder.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(deleteOrder.fulfilled, (state, action) => {
      state.loading = false;
      state.success = action.payload.success;
      state.message = action.payload.message;
    });

    builder.addCase(deleteOrder.rejected, (state, action) => {
      state.loading = false;

      state.error = action.payload?.message || "Error while deleting order";
    });

    // update order status
    builder.addCase(updateOrderStatus.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(updateOrderStatus.fulfilled, (state, action) => {
      state.loading = false;
      state.success = action.payload.success;
      state.order = action.payload.order;
    });

    builder.addCase(updateOrderStatus.rejected, (state, action) => {
      state.loading = false;

      state.error =
        action.payload?.message || "Error while updating order status";
    });
    //fetch product reviews
    builder.addCase(fetchProductReviews.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(fetchProductReviews.fulfilled, (state, action) => {
      state.loading = false;
      state.reviews = action.payload.reviews;
    });

    builder.addCase(fetchProductReviews.rejected, (state, action) => {
      state.loading = false;

      state.error =
        action.payload?.message || "Error while fetching product reviews";
    });

    // delete review
    builder.addCase(deleteReview.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(deleteReview.fulfilled, (state, action) => {
      state.loading = false;
      state.success = action.payload.success;
      state.message = action.payload.message;
    });

    builder.addCase(deleteReview.rejected, (state, action) => {
      state.loading = false;

      state.error = action.payload?.message || "Error while deleting review";
    });
  },
});

export const {
  removeError,
  removeSuccess,
  clearMessage,

  // ✅ ADDED
  removeProductOptimistic,
  restoreDeletedProduct,
} = adminSlice.actions;

export default adminSlice.reducer;
