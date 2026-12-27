
import React, { useState, useEffect, useId } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { PRODUCT_CATEGORIES } from "../../component/seller/ProductCategory";
import { useUpdateProductMutation } from "../../feature/product/productApi";
import { useGetCurrentUserQuery } from "../../feature/user/userApi";
import {
  FaEdit,
  FaTimes,
  FaSpinner,
  FaCheckCircle,
  FaExclamationCircle,
} from "react-icons/fa";

const formVariants = {
  hidden: {
    opacity: 0,
    height: 0,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    height: "auto",
    scale: 1,
  },
  exit: {
    opacity: 0,
    height: 0,
    scale: 0.98,
  },
};

// Populate form with existing product values
const getInitialFormData = (product) => ({
  name: product?.name || product?.title || "",
  category: product?.category ?? "other",
  price: String(product?.price ?? ""),
  description: product?.description || "",
  stock: String(product?.stock ?? ""),
  isWholesaleAvailable:
    product?.isWholesaleAvailable === true,
  wholesalePrice: String(product?.wholesalePrice ?? ""),
  minimumOrderQuantity:
    Number(product?.minimumOrderQuantity) >= 2
      ? String(product.minimumOrderQuantity)
      : "50",
});

const UpdateProductForm = ({ product }) => {
  const formId = useId();

  const [showForm, setShowForm] = useState(false);
  const [localError, setLocalError] = useState("");

  const [formData, setFormData] = useState(() =>
    getInitialFormData(product)
  );

  const {
    data: user,
    isLoading: userLoading,
    isFetching: userFetching,
    isError: userError,
    refetch: refetchProfile,
  } = useGetCurrentUserQuery(undefined, {
    skip: !showForm,
    refetchOnMountOrArgChange: true,
  });

  const [
    updateProduct,
    { isLoading, isSuccess, isError, error, reset },
  ] = useUpdateProductMutation();

  // =========================
  // BUSINESS TYPE VALIDATION
  // =========================

  const businessType = user?.businessType;

  const canSellWholesale =
    user?.role === "seller" &&
    (
      businessType === "brand" ||
      businessType === "wholesaler"
    );

  const wholesaleEnabled =
    canSellWholesale && formData.isWholesaleAvailable;

  const isBusy =
    isLoading || userLoading || userFetching || isSuccess;

  // Update form when product changes and form is closed
  useEffect(() => {
    if (product && !showForm) {
      setFormData(getInitialFormData(product));
    }
  }, [product, showForm]);

  // Auto-hide form on successful update
  useEffect(() => {
    if (isSuccess) {
      const timer = setTimeout(() => {
        setShowForm(false);
        reset();
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [isSuccess, reset]);

  // =========================
  // HANDLE FORM CHANGES
  // =========================

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setLocalError("");

    if (isError) {
      reset();
    }
  };

  const handleOpen = () => {
    setFormData(getInitialFormData(product));
    setLocalError("");
    reset();
    setShowForm(true);
  };

  // =========================
  // UPDATE PRODUCT
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLocalError("");

    if (isBusy) return;

    if (!product?.id) {
      setLocalError("Product ID is missing.");
      return;
    }

    if (!user || userError || user.role !== "seller") {
      setLocalError("Unable to verify your seller account.");
      return;
    }

    const price = Number(formData.price);
    const stock = Number(formData.stock);
    const wholesalePrice = Number(formData.wholesalePrice);
    const minimumOrderQuantity = Number(
      formData.minimumOrderQuantity
    );

    // Product name validation
    if (!formData.name.trim()) {
      setLocalError("Product name is required.");
      return;
    }

    // Category validation
    if (
      !PRODUCT_CATEGORIES.some(
        ({ value }) => value === formData.category
      )
    ) {
      setLocalError("Please select a valid product category.");
      return;
    }

    // Description validation
    if (!formData.description.trim()) {
      setLocalError("Product description is required.");
      return;
    }

    // Retail price validation
    if (!Number.isFinite(price) || price <= 0) {
      setLocalError("Please enter a valid retail price.");
      return;
    }

    // Stock validation
    if (
      formData.stock.trim() === "" ||
      !Number.isSafeInteger(stock) ||
      stock < 0
    ) {
      setLocalError(
        "Stock must be a valid non-negative whole number."
      );
      return;
    }

    // =========================
    // WHOLESALE VALIDATIONS
    // =========================

    if (wholesaleEnabled) {
      if (
        !Number.isFinite(wholesalePrice) ||
        wholesalePrice <= 0
      ) {
        setLocalError(
          "Please enter a valid wholesale price."
        );
        return;
      }

      if (wholesalePrice >= price) {
        setLocalError(
          "Wholesale price must be less than retail price."
        );
        return;
      }

      if (
        !Number.isSafeInteger(minimumOrderQuantity) ||
        minimumOrderQuantity < 2
      ) {
        setLocalError(
          "Minimum wholesale order quantity must be at least 2."
        );
        return;
      }
    }

    // Product payload
    const payload = {
      id: product.id,
      name: formData.name.trim(),
      category: formData.category,
      price,
      description: formData.description.trim(),
      stock,
      isWholesaleAvailable: wholesaleEnabled,
    };

    // Wholesale fields
    if (wholesaleEnabled) {
      payload.wholesalePrice = wholesalePrice;
      payload.minimumOrderQuantity = minimumOrderQuantity;
    } else {
      // Compatibility with older products having MOQ = 1
      // Backend validates MOQ even when wholesale is disabled
      const existingMOQ = Number(
        product.minimumOrderQuantity
      );

      if (
        !Number.isSafeInteger(existingMOQ) ||
        existingMOQ < 2
      ) {
        payload.minimumOrderQuantity = 50;
      }
    }

    try {
      await updateProduct(payload).unwrap();
    } catch (err) {
      console.error("Failed to update product:", err);
    }
  };

  // Cancel and restore original values
  const handleCancel = () => {
    setShowForm(false);
    setFormData(getInitialFormData(product));
    setLocalError("");
    reset();
  };

  const apiErrorMessage = Array.isArray(error?.data?.message)
    ? error.data.message.join(", ")
    : error?.data?.message || "Failed to update product.";

  const inputClass =
    "w-full p-3.5 text-sm text-neutral-900 bg-white border border-neutral-300 rounded-xl outline-none focus:border-black focus:ring-1 focus:ring-black transition-all duration-200 disabled:bg-neutral-100 disabled:cursor-not-allowed";

  const labelClass =
    "block text-xs font-semibold text-neutral-700 uppercase tracking-wide mb-2";

  const discountPercentage =
    Number(formData.price) > 0 &&
    Number(formData.wholesalePrice) > 0 &&
    Number(formData.wholesalePrice) < Number(formData.price)
      ? (
          ((Number(formData.price) -
            Number(formData.wholesalePrice)) /
            Number(formData.price)) *
          100
        ).toFixed(1)
      : null;

  return (
    <div className="space-y-4">

      {/* =========================
          EDIT BUTTON
      ========================== */}

      {!showForm && (
        <motion.button
          type="button"
          onClick={handleOpen}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm font-semibold text-neutral-900 transition-all duration-300 hover:border-black hover:bg-neutral-100"
        >
          <FaEdit className="text-xs" />
          Edit Product
        </motion.button>
      )}

      {/* =========================
          UPDATE PRODUCT FORM
      ========================== */}

      <AnimatePresence>
        {showForm && (
          <motion.div
            key="update-form"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={formVariants}
            transition={{
              duration: 0.3,
              ease: "easeInOut",
            }}
            className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm"
          >

            {/* Form Header */}
            <div className="flex items-center justify-between gap-4 border-b border-neutral-200 bg-neutral-50 px-5 py-4 sm:px-6">

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black text-white">
                  <FaEdit className="text-sm" />
                </div>

                <div>

                  <h4 className="text-base font-bold tracking-tight text-neutral-950">
                    Edit Product Details
                  </h4>

                  <p className="mt-1 text-xs text-neutral-500">
                    Product #{product?.id}
                  </p>

                </div>
              </div>

              <button
                type="button"
                onClick={handleCancel}
                disabled={isLoading || isSuccess}
                aria-label="Close edit form"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-500 transition hover:bg-neutral-100 hover:text-black disabled:opacity-50"
              >
                <FaTimes className="text-xs" />
              </button>

            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5 p-5 sm:p-6"
            >

              {/* Profile Loading */}
              {(userLoading || userFetching) && (
                <div className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-xs text-neutral-500">

                  <FaSpinner className="animate-spin" />

                  Verifying seller account...

                </div>
              )}

              {/* Profile Error */}
              {userError && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">

                  <span>
                    Unable to load seller information.
                  </span>

                  <button
                    type="button"
                    onClick={() => refetchProfile()}
                    className="font-bold underline"
                  >
                    Retry
                  </button>

                </div>
              )}

              {/* =========================
                  BASIC PRODUCT INFORMATION
              ========================== */}

              <div className="space-y-4">

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  {/* Product Name */}
                  <div className="min-w-0">

                    <label
                      htmlFor={`${formId}-name`}
                      className={labelClass}
                    >
                      Product Name
                    </label>

                    <input
                      id={`${formId}-name`}
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                      className={inputClass}
                      placeholder="Enter product name"
                      disabled={isLoading || isSuccess}
                      required
                    />

                  </div>

                  {/* Product Category */}
                  <div className="min-w-0">

                    <label
                      htmlFor={`${formId}-category`}
                      className={labelClass}
                    >
                      Product Category
                    </label>

                    <div className="relative">

                      <select
                        id={`${formId}-category`}
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className={`${inputClass} appearance-none pr-10 cursor-pointer`}
                        disabled={isLoading || isSuccess}
                        required
                      >

                        <option value="" disabled>
                          Select a category
                        </option>

                        {PRODUCT_CATEGORIES.map(({ value, label }) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}

                      </select>

                      <ChevronDown
                        className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
                        aria-hidden="true"
                      />

                    </div>

                  </div>

                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  {/* Retail Price */}
                  <div>

                    <label
                      htmlFor={`${formId}-price`}
                      className={labelClass}
                    >
                      Retail Price
                    </label>

                    <div className="relative">

                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-neutral-500">
                        Rs.
                      </span>

                      <input
                        id={`${formId}-price`}
                        name="price"
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={formData.price}
                        onChange={handleChange}
                        className={`${inputClass} pl-12`}
                        placeholder="0.00"
                        disabled={isLoading || isSuccess}
                        required
                      />

                    </div>
                  </div>

                  {/* Stock Quantity — All Sellers */}
                  <div>

                    <label
                      htmlFor={`${formId}-stock`}
                      className={labelClass}
                    >
                      Stock Quantity
                    </label>

                    <div className="relative">

                      <input
                        id={`${formId}-stock`}
                        name="stock"
                        type="number"
                        min="0"
                        step="1"
                        value={formData.stock}
                        onChange={handleChange}
                        className={`${inputClass} pr-16`}
                        placeholder="Available stock"
                        disabled={isLoading || isSuccess}
                        required
                      />

                      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-neutral-500">
                        Units
                      </span>

                    </div>

                    <p className="mt-1.5 text-xs text-neutral-500">
                      Total available inventory.
                    </p>

                  </div>
                </div>

                {/* Description */}
                <div>

                  <label
                    htmlFor={`${formId}-description`}
                    className={labelClass}
                  >
                    Description
                  </label>

                  <textarea
                    id={`${formId}-description`}
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    className={`${inputClass} resize-none leading-relaxed`}
                    placeholder="Enter product description"
                    disabled={isLoading || isSuccess}
                    required
                  />

                </div>
              </div>

              {/* =========================
                  WHOLESALE CONFIGURATION
                  BRAND & WHOLESALER ONLY
              ========================== */}

              {canSellWholesale && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50"
                >

                  {/* Wholesale Toggle */}
                  <div className="flex items-center justify-between gap-4 p-4 sm:p-5">

                    <div className="min-w-0">

                      <div className="flex flex-wrap items-center gap-2">

                        <h3 className="text-sm font-bold text-neutral-900">
                          Wholesale Availability
                        </h3>

                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                            wholesaleEnabled
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-neutral-200 text-neutral-600"
                          }`}
                        >
                          {wholesaleEnabled
                            ? "Enabled"
                            : "Disabled"}
                        </span>

                      </div>

                      <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">
                        Allow eligible businesses to purchase
                        this product in bulk.
                      </p>

                    </div>

                    {/* Toggle Switch */}
                    <label
                      className={`relative inline-flex shrink-0 items-center ${
                        isLoading || isSuccess
                          ? "cursor-not-allowed opacity-50"
                          : "cursor-pointer"
                      }`}
                    >

                      <input
                        type="checkbox"
                        name="isWholesaleAvailable"
                        checked={wholesaleEnabled}
                        onChange={handleChange}
                        aria-label="Wholesale availability"
                        role="switch"
                        disabled={isLoading || isSuccess}
                        className="peer sr-only"
                      />

                      <div
                        className="h-7 w-12 rounded-full bg-neutral-300
                          transition-colors duration-300
                          peer-checked:bg-black
                          after:absolute after:left-1 after:top-1
                          after:h-5 after:w-5 after:rounded-full
                          after:bg-white after:shadow-sm
                          after:transition-transform
                          after:duration-300
                          after:content-['']
                          peer-checked:after:translate-x-5
                          peer-focus-visible:ring-2
                          peer-focus-visible:ring-neutral-500
                          peer-focus-visible:ring-offset-2"
                      />

                    </label>
                  </div>

                  {/* Wholesale Inputs */}
                  {wholesaleEnabled && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4 border-t border-neutral-200 p-4 sm:p-5"
                    >

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        {/* Wholesale Price */}
                        <div>

                          <label
                            htmlFor={`${formId}-wholesalePrice`}
                            className={labelClass}
                          >
                            Wholesale Price
                          </label>

                          <div className="relative">

                            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-neutral-500">
                              Rs.
                            </span>

                            <input
                              id={`${formId}-wholesalePrice`}
                              name="wholesalePrice"
                              type="number"
                              step="0.01"
                              min="0.01"
                              value={formData.wholesalePrice}
                              onChange={handleChange}
                              className={`${inputClass} pl-12`}
                              placeholder="0.00"
                              disabled={isLoading || isSuccess}
                              required
                            />

                          </div>

                          <p className="mt-1.5 text-xs text-neutral-500">
                            Wholesale price per unit.
                          </p>

                        </div>

                        {/* Minimum Order Quantity */}
                        <div>

                          <label
                            htmlFor={`${formId}-minimumOrderQuantity`}
                            className={labelClass}
                          >
                            Minimum Order Quantity
                          </label>

                          <div className="relative">

                            <input
                              id={`${formId}-minimumOrderQuantity`}
                              name="minimumOrderQuantity"
                              type="number"
                              min="2"
                              step="1"
                              value={
                                formData.minimumOrderQuantity
                              }
                              onChange={handleChange}
                              className={`${inputClass} pr-16`}
                              placeholder="50"
                              disabled={isLoading || isSuccess}
                              required
                            />

                            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-neutral-500">
                              Units
                            </span>

                          </div>

                          <p className="mt-1.5 text-xs text-neutral-500">
                            Minimum quantity for bulk orders.
                          </p>

                        </div>
                      </div>

                      {/* Eligible Buyer Information */}
                      <div className="rounded-xl border border-neutral-200 bg-white p-4">

                        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                          Eligible Wholesale Buyers
                        </p>

                        <p className="mt-1.5 text-sm font-bold text-neutral-900">
                          {businessType === "brand"
                            ? "Wholesalers"
                            : "Retailers"}
                        </p>

                        <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                          {businessType === "brand"
                            ? "Approved wholesalers can purchase this product in bulk."
                            : "Approved retailers can purchase this product in bulk."}
                        </p>

                      </div>

                      {/* Wholesale Discount Preview */}
                      {discountPercentage !== null && (
                        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">

                          <span className="text-xs font-semibold text-emerald-800">
                            Wholesale Discount
                          </span>

                          <span className="text-sm font-bold text-emerald-700">
                            {discountPercentage}% OFF
                          </span>

                        </div>
                      )}

                    </motion.div>
                  )}

                </motion.div>
              )}

              {/* =========================
                  STATUS MESSAGES
              ========================== */}

              <AnimatePresence>

                {/* Success Message */}
                {isSuccess && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    role="status"
                    className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-700"
                  >

                    <FaCheckCircle className="shrink-0" />

                    Product updated successfully!

                  </motion.div>
                )}

                {/* Validation and API Errors */}
                {(localError || isError) && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
                  >

                    <FaExclamationCircle className="mt-0.5 shrink-0" />

                    <span>
                      {localError || apiErrorMessage}
                    </span>

                  </motion.div>
                )}

              </AnimatePresence>

              {/* =========================
                  ACTION BUTTONS
              ========================== */}

              <div className="flex flex-col sm:flex-row gap-3 border-t border-neutral-100 pt-5">

                <motion.button
                  type="submit"
                  whileHover={{ scale: isBusy ? 1 : 1.01 }}
                  whileTap={{ scale: isBusy ? 1 : 0.98 }}
                  disabled={isBusy || userError || !user}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-black bg-black px-5 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <FaSpinner className="animate-spin" />
                      Updating Product...
                    </>
                  ) : isSuccess ? (
                    <>
                      <FaCheckCircle />
                      Updated
                    </>
                  ) : (
                    <>
                      <FaEdit className="text-xs" />
                      Save Changes
                    </>
                  )}
                </motion.button>

                <motion.button
                  type="button"
                  onClick={handleCancel}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isLoading || isSuccess}
                  className="flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-neutral-100 px-6 py-3.5 text-sm font-semibold text-neutral-700 transition-all duration-300 hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FaTimes className="text-xs" />
                  Cancel
                </motion.button>

              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UpdateProductForm;
