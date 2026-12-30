import { createSlice } from "@reduxjs/toolkit";

// Recalculate cart totals
const calculateCartTotals = (state) => {
  state.totalQuantity = state.items.reduce(
    (total, item) => total + Number(item.quantity),
    0
  );

  state.totalAmount =
    state.items.reduce(
      (total, item) =>
        total +
        Math.round(Number(item.price) * 100) *
          Number(item.quantity),
      0
    ) / 100;
};

// Calculate product total price
const calculateTotalPrice = (price, quantity) => {
  return (Math.round(Number(price) * 100) * quantity) / 100;
};

const cartSlice = createSlice({
  name: "cart",

  initialState: {
    items: [],
    totalQuantity: 0,
    totalAmount: 0,
  },

  reducers: {
    // =========================
    // ADD TO CART
    // =========================

    addToCart: (state, action) => {
      const newItem = action.payload;

      const orderType =
        newItem.orderType === "b2b" ? "b2b" : "b2c";

      const isWholesale = orderType === "b2b";

      // Determine price according to order type
      const price = isWholesale
        ? Number(newItem.wholesalePrice)
        : Number(newItem.price);

      // Determine minimum quantity
      const minimumOrderQuantity = isWholesale
        ? Number(newItem.minimumOrderQuantity)
        : 1;

      // Selected quantity or default quantity
      const quantity = Number(
        newItem.quantity ?? minimumOrderQuantity
      );

      const stock = Number(newItem.stock);

      // Product ID validation
      if (!newItem.id) {
        return;
      }

      // Price validation
      if (!Number.isFinite(price) || price <= 0) {
        return;
      }

      // Stock validation
      if (
        newItem.stock == null ||
        newItem.stock === "" ||
        !Number.isSafeInteger(stock) ||
        stock < 1
      ) {
        return;
      }

      // Wholesale availability validation
      if (
        isWholesale &&
        newItem.isWholesaleAvailable !== true
      ) {
        return;
      }

      // MOQ validation
      if (
        isWholesale &&
        (
          !Number.isSafeInteger(minimumOrderQuantity) ||
          minimumOrderQuantity < 2
        )
      ) {
        return;
      }

      // Selected quantity validation
      if (
        !Number.isSafeInteger(quantity) ||
        quantity < minimumOrderQuantity
      ) {
        return;
      }

      // Prevent mixing B2B and B2C products
      const hasDifferentOrderType = state.items.some(
        (item) =>
          (item.orderType || "b2c") !== orderType
      );

      if (hasDifferentOrderType) {
        return;
      }

      // Find existing product
      const existingItem = state.items.find(
        (item) =>
          String(item.id) === String(newItem.id)
      );

      if (existingItem) {
        const updatedQuantity =
          Number(existingItem.quantity) + quantity;

        // Prevent exceeding available stock
        if (
          !Number.isSafeInteger(updatedQuantity) ||
          updatedQuantity > stock
        ) {
          return;
        }

        // Update existing product
        Object.assign(existingItem, {
          ...newItem,
          price,
          quantity: updatedQuantity,
          stock,
          orderType,
          minimumOrderQuantity,
          totalPrice: calculateTotalPrice(
            price,
            updatedQuantity
          ),
        });

      } else {
        // Stock validation for new cart item
        if (quantity > stock) {
          return;
        }

        // Add new product
        state.items.push({
          ...newItem,

          price,
          quantity,
          stock,
          orderType,
          minimumOrderQuantity,

          totalPrice: calculateTotalPrice(
            price,
            quantity
          ),
        });
      }

      // Recalculate cart totals
      calculateCartTotals(state);
    },

    // =========================
    // REMOVE FROM CART
    // =========================

    removeFromCart: (state, action) => {
      const id = action.payload;

      state.items = state.items.filter(
        (item) => String(item.id) !== String(id)
      );

      // Recalculate cart totals
      calculateCartTotals(state);
    },

    // =========================
    // UPDATE QUANTITY
    // =========================

    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;

      const updatedQuantity = Number(quantity);

      const existingItem = state.items.find(
        (item) => String(item.id) === String(id)
      );

      if (!existingItem) {
        return;
      }

      const isWholesale =
        existingItem.orderType === "b2b";

      const minimumOrderQuantity = isWholesale
        ? Number(existingItem.minimumOrderQuantity)
        : 1;

      const stock = Number(existingItem.stock);
      const price = Number(existingItem.price);

      // Price validation
      if (!Number.isFinite(price) || price <= 0) {
        return;
      }

      // Quantity must be a positive whole number
      if (
        !Number.isSafeInteger(updatedQuantity) ||
        updatedQuantity < 1
      ) {
        return;
      }

      // Wholesale MOQ validation
      if (
        isWholesale &&
        (
          !Number.isSafeInteger(minimumOrderQuantity) ||
          minimumOrderQuantity < 2 ||
          updatedQuantity < minimumOrderQuantity
        )
      ) {
        return;
      }

      // Available stock validation
      if (
        existingItem.stock == null ||
        existingItem.stock === "" ||
        !Number.isSafeInteger(stock) ||
        updatedQuantity > stock
      ) {
        return;
      }

      // Update product quantity
      existingItem.quantity = updatedQuantity;

      // Update product total price
      existingItem.totalPrice = calculateTotalPrice(
        price,
        updatedQuantity
      );

      // Recalculate cart totals
      calculateCartTotals(state);
    },

    // =========================
    // CLEAR CART
    // =========================

    clearCart: (state) => {
      state.items = [];
      state.totalQuantity = 0;
      state.totalAmount = 0;
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;