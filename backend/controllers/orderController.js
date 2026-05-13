import Order from "../models/orderModel.js";
import Product from "../models/productModel.js";
import handleAsyncError from "../middleware/handleAsyncError.js";
import HandleError from "../utils/handleError.js";

// Create new order
export const createNewOrder = handleAsyncError(async (req, res, next) => {
  const {
    shippingInfo,
    orderItems,
    paymentInfo,
    itemPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
  } = req.body;

  const order = await Order.create({
    shippingInfo,
    orderItems,
    paymentInfo,
    itemPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
    paidAt: Date.now(),
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Order created successfully",
    order,
  });
});

// Admin - Get Single order details
export const getSingleOrderDetails = handleAsyncError(
  async (req, res, next) => {
    const order = await Order.findById(req.params.id).populate(
      "user",
      "name email",
    );

    if (!order) {
      return next(
        new HandleError(`Order not found with id: ${req.params.id}`, 404),
      );
    }

    res.status(200).json({
      success: true,
      order,
    });
  },
);

// All orders of logged in user
export const getLoggedInUserOrders = handleAsyncError(
  async (req, res, next) => {
    const orders = await Order.find({ user: req.user._id });

    if (!orders) {
      return next(new HandleError("Orders not found", 404));
    }

    res.status(200).json({
      success: true,
      orders,
    });
  },
);

// Admin - Get all orders
export const getAllOrders = handleAsyncError(async (req, res, next) => {
  const orders = await Order.find().populate("user", "name email");

  if (!orders) {
    return next(new HandleError("Orders not found", 404));
  }

  let totalAmount = 0;
  orders.forEach((order) => {
    totalAmount += order.totalPrice;
  });

  res.status(200).json({
    success: true,
    orders,
    totalAmount,
  });
});

// Admin - Update order status => process order
export const updateOrderStatus = handleAsyncError(async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(
      new HandleError(`Order not found with id: ${req.params.id}`, 404),
    );
  }

  if (order.orderStatus === "Delivered") {
    return next(new HandleError("This order is already delivered", 400));
  }

  // Update product stock only when order is being delivered
  await Promise.all(
    order.orderItems.map(async (item) => {
      await updateQuantity(item.product, item.quantity);
    }),
  );
  order.orderStatus = req.body.status;

  if (req.body.status === "Delivered") {
    order.deliveredAt = Date.now();
  }

  await order.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message:
      req.body.status === "Delivered"
        ? "Order delivered successfully"
        : "Order status updated successfully",
    order,
  });
});

// Update product quantity after order is delivered
async function updateQuantity(id, quantity) {
  const product = await Product.findById(id);

  if (!product) {
    throw new Error("Product not found");
  }

  product.stock -= quantity;
  await product.save({ validateBeforeSave: false });
}

// Admin - Delete order
export const deleteOrder = handleAsyncError(async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(
      new HandleError(`Order not found with id: ${req.params.id}`, 404),
    );
  }

  if (order.orderStatus !== "Delivered") {
    return next(
      new HandleError(
        "This order is under processing and cannot be deleted",
        400,
      ),
    );
  }

  await order.deleteOne({ _id: req.params.id });

  res.status(200).json({
    success: true,
    message: "Order deleted successfully",
  });
});
