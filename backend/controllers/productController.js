import Product from "../models/productModel.js";
import handleAsyncError from "../middleware/handleAsyncError.js";
import mongoose from "mongoose";
import HandleError from "../utils/handleError.js";
import ApiFunctionality from "../utils/apiFunctionality.js";
import { v2 as cloudinary } from "cloudinary";

// Helper function to validate MongoDB ObjectId
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// 1. Create a new product
export const createProducts = handleAsyncError(async (req, res, next) => {
  let images = [];

  // Handle single and multiple images
  if (req.body.images) {
    if (typeof req.body.images === "string") {
      images.push(req.body.images);
    } else if (Array.isArray(req.body.images)) {
      images = req.body.images;
    }
  }

  // Upload images to Cloudinary
  const imagesLinks = [];

  for (let i = 0; i < images.length; i++) {
    const result = await cloudinary.uploader.upload(images[i], {
      folder: "products",
    });

    imagesLinks.push({
      public_id: result.public_id,
      url: result.secure_url,
    });
  }

  // Replace base64 images with Cloudinary links
  req.body.images = imagesLinks;

  // Save logged in user ID
  req.body.user = req.user.id;

  // Create product
  const product = await Product.create(req.body);

  res.status(201).json({
    success: true,
    message: "Product created successfully",
    product,
  });
});

// 2. Get all products with search, filter, and pagination
export const getAllProducts = handleAsyncError(async (req, res, next) => {
  // console.log(req.query);

  const resultsPerPage = 4;

  const apiFeatures = new ApiFunctionality(Product.find(), req.query)
    .search()
    .filter();

  // Getting filtered query before pagination
  const filteredQuery = apiFeatures.query.clone();

  const productCount = await filteredQuery.countDocuments();

  // calculate total pages
  const totalPages = Math.ceil(productCount / resultsPerPage);

  const page = Number(req.query.page) || 1;

  if (page > totalPages && totalPages > 0) {
    return next(new HandleError("This page does not exist", 400));
  }

  // Apply pagination after getting the count
  apiFeatures.pagination(resultsPerPage);

  // Get products with search, filter, and pagination applied
  const products = await apiFeatures.query;

  // Check if products are found
  if (!products || products.length === 0) {
    return next(new HandleError("No products found", 404));
  }

  res.status(200).json({
    success: true,
    products,
    productCount,
    resultsPerPage,
    totalPages,
    currentPage: page,
  });
});

// 3. Get product by ID
export const getProductById = handleAsyncError(async (req, res, next) => {
  const { id } = req.params;

  // Validate ID format
  if (!isValidObjectId(id)) {
    return next(new HandleError("Invalid product ID format", 400));
  }

  const product = await Product.findById(id);

  if (!product) {
    return next(new HandleError("Product not found", 404));
  }

  res.status(200).json({
    success: true,
    product,
  });
});

// 4. Admin - Update a product
export const updateProduct = handleAsyncError(async (req, res, next) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return next(new HandleError("Invalid product ID format", 400));
  }

  let product = await Product.findById(id);

  if (!product) {
    return next(new HandleError("Product not found", 404));
  }

  // ✅ ALWAYS define it here
  let images = [];

  if (req.body.images) {
    if (typeof req.body.images === "string") {
      images.push(req.body.images);
    } else if (Array.isArray(req.body.images)) {
      images = req.body.images;
    }
  }

  let imagesLinks = [];

  if (images.length > 0) {
    // 1. upload first
    for (let i = 0; i < images.length; i++) {
      const result = await cloudinary.uploader.upload(images[i], {
        folder: "products",
      });

      imagesLinks.push({
        public_id: result.public_id,
        url: result.secure_url,
      });
    }

    // 2. delete old AFTER upload success
    for (let i = 0; i < product.images.length; i++) {
      await cloudinary.uploader.destroy(product.images[i].public_id);
    }

    req.body.images = imagesLinks;
  }

  if (Object.keys(req.body).length === 0) {
    return next(new HandleError("Please provide fields to update", 400));
  }

  product = await Product.findByIdAndUpdate(id, req.body, {
    returnDocument: "after",
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: "Product updated successfully",
    product,
  });
});

// 5. Admin - Delete a product
export const deleteProduct = handleAsyncError(async (req, res, next) => {
  const { id } = req.params;

  // Validate ID format
  if (!isValidObjectId(id)) {
    return next(new HandleError("Invalid product ID format", 400));
  }

  const product = await Product.findById(id);

  if (!product) {
    return next(new HandleError("Product not found", 404));
  }

  // Delete images from Cloudinary
  for (let i = 0; i < product.images.length; i++) {
    await cloudinary.uploader.destroy(product.images[i].public_id);
  }

  // Delete product from database
  await Product.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    message: "Product deleted successfully",
  });
});

// 6. Create and Update product review
export const createProductReview = handleAsyncError(async (req, res, next) => {
  const { rating, comment, productId } = req.body;

  if (!rating || !comment || !productId) {
    return next(new HandleError("Please provide all fields", 400));
  }

  const product = await Product.findById(productId);

  // Check product exists
  if (!product) {
    return next(new HandleError("Product not found", 404));
  }

  const review = {
    user: req.user._id,
    name: req.user.name,
    rating: Number(rating),
    comment,
  };

  const reviewExists = product.reviews.find(
    (rev) => rev.user.toString() === req.user._id.toString(),
  );

  if (reviewExists) {
    product.reviews.forEach((rev) => {
      if (rev.user.toString() === req.user._id.toString()) {
        rev.rating = Number(rating);
        rev.comment = comment;
      }
    });
  } else {
    product.reviews.push(review);
    product.numOfReviews = product.reviews.length;
  }

  let sum = 0;

  product.reviews.forEach((rev) => {
    sum += rev.rating;
  });

  product.ratings =
    product.reviews.length > 0 ? sum / product.reviews.length : 0;

  await product.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: "Review submitted successfully",
  });
});

// 7. Get product reviews
export const getProductReviews = handleAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.query.id);

  if (!product) {
    return next(
      new HandleError(`Product not found with id: ${req.query.id}`, 404),
    );
  }

  res.status(200).json({
    success: true,
    reviews: product.reviews,
  });
});

// 8. Delete product review
export const deleteProductReview = handleAsyncError(async (req, res, next) => {
  const { productId, id: reviewId } = req.query;

  const product = await Product.findById(productId);

  if (!product) {
    return next(
      new HandleError(`Product not found with id: ${productId}`, 404),
    );
  }

  if (!product.reviews || product.reviews.length === 0) {
    return next(new HandleError("No reviews found for this product", 404));
  }

  const reviewExists = product.reviews.find(
    (rev) => rev._id.toString() === reviewId.toString(),
  );

  if (!reviewExists) {
    return next(new HandleError(`Review not found with id: ${reviewId}`, 404));
  }

  const reviews = product.reviews.filter(
    (rev) => rev._id.toString() !== reviewId.toString(),
  );

  let sum = 0;

  reviews.forEach((rev) => {
    sum += rev.rating;
  });

  const ratings = reviews.length > 0 ? sum / reviews.length : 0;

  const numOfReviews = reviews.length;

  await Product.findByIdAndUpdate(
    productId,
    {
      reviews,
      ratings,
      numOfReviews,
    },
    {
      new: true,
      runValidators: true,
    },
  );

  res.status(200).json({
    success: true,
    message: "Review deleted successfully",
  });
});

// 9. Admin - Get all products
export const getAdminProducts = handleAsyncError(async (req, res, next) => {
  const products = await Product.find();

  if (!products || products.length === 0) {
    return next(new HandleError("No products found", 404));
  }

  res.status(200).json({
    success: true,
    products,
  });
});
