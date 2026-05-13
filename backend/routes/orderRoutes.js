import express from "express";
import {
  createNewOrder,
  getSingleOrderDetails,
  getLoggedInUserOrders,
  updateOrderStatus,
  deleteOrder,
  getAllOrders,
} from "../controllers/orderController.js";
import { roleBasedAccess, verifyUserAuth } from "../middleware/userAuth.js";
const router = express.Router();

router.route("/new/order").post(verifyUserAuth, createNewOrder);
router.route("/order/:id").get(verifyUserAuth, getSingleOrderDetails);
router
  .route("/admin/order/:id")
  .put(verifyUserAuth, roleBasedAccess("admin"), updateOrderStatus)
  .delete(verifyUserAuth, roleBasedAccess("admin"), deleteOrder);
router.route("/orders/user").get(verifyUserAuth, getLoggedInUserOrders);
router
  .route("/admin/orders")
  .get(verifyUserAuth, roleBasedAccess("admin"), getAllOrders);

export default router;
