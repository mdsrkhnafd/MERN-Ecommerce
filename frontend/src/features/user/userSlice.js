import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Register Api
export const register = createAsyncThunk(
  "user/register",
  async (userData, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      };
      const { data } = await axios.post("/api/v1/register", userData, config);
      console.log("Registration Data");

      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "An error occurred");
    }
  },
);

// Login Api
export const login = createAsyncThunk(
  "user/login",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
        },
      };
      const { data } = await axios.post(
        "/api/v1/login",
        { email, password },
        config,
      );
      console.log("Login Data");
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Login failed. Please try again.",
      );
    }
  },
);

// Update Profile Api
export const updateUserProfile = createAsyncThunk(
  "user/updateProfile",
  async (userData, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      };
      const { data } = await axios.put(
        "/api/v1/profile/update",
        userData,
        config,
      );
      console.log("Update Profile Data");
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: "Failed updating profile" },
      );
    }
  },
);

// Update Password
export const updatePassword = createAsyncThunk(
  "user/updatePassword",
  async (passwordData, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      };
      const { data } = await axios.put(
        "/api/v1/password/update",
        passwordData,
        config,
      );
      console.log("Update Password Data");
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: "Failed updating password" },
      );
    }
  },
);

// Forgot Email
export const forgotPassword = createAsyncThunk(
  "user/forgotPassword",
  async (email, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
        },
      };
      const { data } = await axios.post(
        "/api/v1/password/forgot",
        email,
        config,
      );
      console.log("Email Sent Data");
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: "Email Send Failed" },
      );
    }
  },
);

// Reset Password
export const resetPassword = createAsyncThunk(
  "user/resetPassword",
  async ({ token, passwordData }, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
        },
      };
      const { data } = await axios.put(
        `/api/v1/reset/${token}`,
        passwordData,
        config,
      );
      console.log("Password Reset Data");
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: "Password Reset Failed" },
      );
    }
  },
);

// load user
export const loadUser = createAsyncThunk(
  "user/loadUser",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get("/api/v1/profile");
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed loading user profile",
      );
    }
  },
);

// Logout Api
export const logout = createAsyncThunk(
  "user/logout",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get("/api/v1/logout", {
        withCredentials: true,
      });
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Logout failed. Please try again.",
      );
    }
  },
);

const userSlice = createSlice({
  name: "user",
  initialState: {
    user: localStorage.getItem("user")
      ? JSON.parse(localStorage.getItem("user"))
      : null,
    loading: false,
    error: null,
    success: false,
    isAuthenticated:
      localStorage.getItem("isAuthenticated") === "true" ? true : false,
    message: null,
  },
  reducers: {
    removeError: (state) => {
      state.error = null;
    },
    removeSuccess: (state) => {
      state.success = false;
    },
  },

  extraReducers: (builder) => {
    // Register Case
    builder
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.user = action.payload?.user || null;
        state.isAuthenticated = Boolean(action.payload?.user);

        // Store in localStorage for persistence
        localStorage.setItem("user", JSON.stringify(state.user));
        localStorage.setItem(
          "isAuthenticated",
          JSON.stringify(state.isAuthenticated),
        );
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload?.message || "Registration failed. Please try again.";
        // state.success = false;
        state.user = null;
        state.isAuthenticated = false;
      });

    // Login Case
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.user = action.payload?.user || null;
        state.isAuthenticated = Boolean(action.payload?.user);
        // console.log(state.user);

        // Store in localStorage for persistence
        localStorage.setItem("user", JSON.stringify(state.user));
        localStorage.setItem(
          "isAuthenticated",
          JSON.stringify(state.isAuthenticated),
        );
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload?.message || "Login failed. Please try again.";
        // state.success = false;
        state.user = null;
        state.isAuthenticated = false;
      });

    // Loading User Case
    builder
      .addCase(loadUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadUser.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.user = action.payload?.user || null;
        state.isAuthenticated = Boolean(action.payload?.user);

        // Store in localStorage for persistence
        localStorage.setItem("user", JSON.stringify(state.user));
        localStorage.setItem(
          "isAuthenticated",
          JSON.stringify(state.isAuthenticated),
        );
      })
      .addCase(loadUser.rejected, (state, action) => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;

        // ❌ do NOT show error toast for auth check
        state.error = action.payload?.message || "Failed loading user profile";

        // ✅ IMPORTANT: ignore 401
        if (action.payload?.status === 401) {
          state.error = null;
        } else {
          state.error =
            action.payload?.message || "Failed loading user profile";
        }

        localStorage.removeItem("user");
        localStorage.removeItem("isAuthenticated");
      });

    // Logout Case
    builder
      .addCase(logout.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logout.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
        state.success = true;
        state.user = null;
        state.isAuthenticated = false;

        // Clear localStorage on logout
        localStorage.removeItem("user");
        localStorage.removeItem("isAuthenticated");
      })
      .addCase(logout.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload?.message || "Logout failed. Please try again.";
        // state.success = false;
        state.user = null;
        state.isAuthenticated = false;
      });

    // Update Profile Case
    builder
      .addCase(updateUserProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.success = action.payload?.success;
        state.user = action.payload?.user || null;
        state.message = action.payload?.message;
        // console.log(state.user);
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed updating profile";
        // state.success = false;
        state.user = null;
        state.isAuthenticated = false;
      });

    // Update Password Case
    builder
      .addCase(updatePassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePassword.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.success = action.payload?.success;
        state.message = action.payload?.message;
        // console.log(state.user);
      })
      .addCase(updatePassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed updating password";
      });

    // Forgot Password Case
    builder
      .addCase(forgotPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.success = action.payload?.success;
        state.message = action.payload?.message || "Email sent successfully";
        // console.log(state.user);
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Email Send Failed";
      });

    // Reset Password Case
    builder
      .addCase(resetPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.success = action.payload?.success;
        state.message =
          action.payload?.message || "Password reset successfully";
        state.user = null;
        state.isAuthenticated = false;
        // console.log(state.user);
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Password Reset Failed";
      });
  },
});

export const { removeError, removeSuccess } = userSlice.actions;
export default userSlice.reducer;
