import crypto from "crypto";
import handleAsyncError from "../middleware/handleAsyncError.js";
import HandleError from "../utils/handleError.js";
import User from "../models/userModel.js";
import { sendToken } from "../utils/jwtToken.js";
import { sendEmail } from "../utils/sendEmail.js";
import { v2 as cloudinary } from "cloudinary";

// register user
export const registerUser = handleAsyncError(async (req, res, next) => {
  const { name, email, password, avatar } = req.body;

  // file upload on cloudinary
  const myCloud = await cloudinary.uploader.upload(avatar, {
    folder: "avatars",
    width: 150,
    crop: "scale",
  });

  const user = await User.create({
    name,
    email,
    password,
    avatar: {
      public_id: myCloud.public_id,
      url: myCloud.secure_url,
    },
  });

  // create token and save in cookie
  sendToken(user, 201, res);
});

// login user
export const loginUser = handleAsyncError(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new HandleError("Please enter email and password", 400));
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    return next(new HandleError("User not found", 404));
  }
  // compare password
  const isPasswordMatched = await user.comparePassword(password);

  if (!isPasswordMatched) {
    return next(new HandleError("Invalid email or password", 401));
  }

  // create token and save in cookie
  sendToken(user, 200, res);
});

// logout user
export const logoutUser = handleAsyncError(async (req, res, next) => {
  res.cookie("token", null, {
    expires: new Date(Date.now()),
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

// forget password
export const requestPasswordReset = handleAsyncError(async (req, res, next) => {
  const { email } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return next(new HandleError("User not found", 404));
  }

  let resetToken;
  try {
    resetToken = user.getResetPasswordResetToken();
    // console.log(resetToken);

    await user.save({ validateBeforeSave: false });
  } catch (error) {
    return next(
      new HandleError(
        "Could not save reset token, please try again later",
        500,
      ),
    );
  }

  // const resetPasswordUrl = `${req.protocol}://${req.get("host")}/reset/${resetToken}`;
  const resetPasswordUrl = `http://localhost:5173/reset/${resetToken}`;
  // console.log(resetPasswordUrl);

  const message = `Use the following link to reset your password: \n\n 
  ${resetPasswordUrl}. \n\n This link will expire in 5 minutes. \n\n
   If you did not request a password reset, please ignore this email.`;

  try {
    // Send email to user
    await sendEmail({
      email: user.email,
      subject: "Password Reset Request",
      message,
    });

    res.status(200).json({
      success: true,
      message: `Email sent to ${user.email} successfully`,
    });
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save({ validateBeforeSave: false });

    return next(
      new HandleError("Email could not be sent, please try again later", 500),
    );
  }
});

// reset password
export const resetPassword = handleAsyncError(async (req, res, next) => {
  const { token } = req.params;
  const { password, confirmPassword } = req.body;

  const resetPasswordToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return next(new HandleError("Token is invalid or has expired", 400));
  }

  if (password !== confirmPassword) {
    return next(new HandleError("Password does not match", 400));
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;

  await user.save();

  sendToken(user, 200, res);
});

// get user details
export const getUserDetails = handleAsyncError(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    return next(new HandleError("User not found", 404));
  }

  res.status(200).json({
    success: true,
    user,
  });
});

// update user password
export const updatePassword = handleAsyncError(async (req, res, next) => {
  const { oldPassword, newPassword, confirmNewPassword } = req.body;

  const user = await User.findById(req.user.id).select("+password");

  if (!user) {
    return next(new HandleError("User not found", 404));
  }
  const isPasswordMatched = await user.comparePassword(oldPassword);

  if (!isPasswordMatched) {
    return next(new HandleError("Old password is incorrect", 400));
  }
  if (newPassword !== confirmNewPassword) {
    return next(new HandleError("Password does not match", 400));
  }

  user.password = newPassword;
  await user.save();

  sendToken(user, 200, res);
});

// Update user profile
export const updateProfile = handleAsyncError(async (req, res, next) => {
  const { name, email, avatar } = req.body;

  const updateUserDetails = {
    name,
    email,
  };

  // only update avatar if new image is selected
  if (avatar) {
    const user = await User.findById(req.user.id);

    if (user?.avatar?.public_id) {
      await cloudinary.uploader.destroy(user.avatar.public_id);
    }

    const myCloud = await cloudinary.uploader.upload(avatar, {
      folder: "avatars",
      width: 150,
      crop: "scale",
    });

    updateUserDetails.avatar = {
      public_id: myCloud.public_id,
      url: myCloud.secure_url,
    };
  }

  const user = await User.findByIdAndUpdate(req.user.id, updateUserDetails, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    user,
  });
});

// Admin - Get all users information
export const getUsersList = handleAsyncError(async (req, res, next) => {
  const users = await User.find();

  if (!users || users.length === 0) {
    return next(new HandleError("No users found", 404));
  }

  res.status(200).json({
    success: true,
    users,
  });
});

// Admin - Get single user details
export const getSingleUserDetails = handleAsyncError(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(
      new HandleError(`User not found with id: ${req.params.id}`, 404),
    );
  }

  res.status(200).json({
    success: true,
    user,
  });
});

// Admin - Update user role and details
export const updateUserRole = handleAsyncError(async (req, res, next) => {
  const { id } = req.params;
  const { role } = req.body;

  const updateUserDetails = {
    role,
  };

  const user = await User.findByIdAndUpdate(id, updateUserDetails, {
    new: true,
    runValidators: true,
    useFindAndModify: false,
  });

  if (!user) {
    return next(new HandleError("User not found", 404));
  }

  res.status(200).json({
    success: true,
    message: "User role updated successfully",
    user,
  });
});

// Admin - Delete user (Not implemented yet)
export const deleteUser = handleAsyncError(async (req, res, next) => {
  const { id } = req.params;

  const user = await User.findById(id);

  if (!user) {
    return next(new HandleError(`User not found with id: ${id}`, 404));
  }

  // Delete avatar
  if (user.avatar && user.avatar.public_id) {
    await cloudinary.uploader.destroy(user.avatar.public_id);
  }

  // Delete user
  await User.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    message: "User deleted successfully",
  });
});
