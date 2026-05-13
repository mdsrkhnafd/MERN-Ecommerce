import express from "express";
import {
  createProducts,
  getAllProducts,
  updateProduct,
  deleteProduct,
  getProductById,
  getAdminProducts,
  createProductReview,
  getProductReviews,
  deleteProductReview,
} from "../controllers/productController.js";
import { roleBasedAccess, verifyUserAuth } from "../middleware/userAuth.js";

const router = express.Router();

// Routes
// router.get("/products", getAllProducts);
// router.post("/products", createProducts);
router.route("/products").get(getAllProducts);
router
  .route("/admin/products")
  .get(verifyUserAuth, roleBasedAccess("admin"), getAdminProducts);

router
  .route("/admin/product/create")
  .post(verifyUserAuth, roleBasedAccess("admin"), createProducts);

router
  .route("/admin/product/:id")
  .put(verifyUserAuth, roleBasedAccess("admin"), updateProduct)
  .delete(verifyUserAuth, roleBasedAccess("admin"), deleteProduct);

router.route("/product/:id").get(getProductById);
router.route("/review").put(verifyUserAuth, createProductReview);
router
  .route("/admin/reviews")
  .get(verifyUserAuth, roleBasedAccess("admin"), getProductReviews)
  .delete(verifyUserAuth, roleBasedAccess("admin"), deleteProductReview);

export default router;
