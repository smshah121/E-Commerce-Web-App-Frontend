
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Plus } from "lucide-react";
import { useCreateProductMutation } from "../../feature/product/productApi";
import { useGetCurrentUserQuery } from "../../feature/user/userApi";
import { PRODUCT_CATEGORIES } from "../../component/seller/ProductCategory";
import { toast } from "react-toastify";

const CreateProductForm = () => {
  const [createProduct, { isLoading }] = useCreateProductMutation();

  const { data: user, isLoading: userLoading } =
    useGetCurrentUserQuery();

  const businessType = user?.businessType;

  const canSellWholesale =
    businessType === "brand" ||
    businessType === "wholesaler";

  const initialFormData = {
    name: "",
    category: "",
    price: "",
    description: "",
    stock: "",
    isWholesaleAvailable: false,
    wholesalePrice: "",
    minimumOrderQuantity: 50,
  };

  const [formData, setFormData] = useState(initialFormData);

  const wholesaleEnabled =
    canSellWholesale && formData.isWholesaleAvailable;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const price = Number(formData.price);
    const stock = Number(formData.stock);
    const wholesalePrice = Number(formData.wholesalePrice);
    const minimumOrderQuantity = Number(
      formData.minimumOrderQuantity
    );

    // Category validation
    if (
      !PRODUCT_CATEGORIES.some(
        ({ value }) => value === formData.category
      )
    ) {
      toast.error("Please select a valid product category");
      return;
    }

    // Retail price validation
    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Please enter a valid retail price");
      return;
    }

    // Stock validation
    if (
      formData.stock.trim() === "" ||
      !Number.isSafeInteger(stock) ||
      stock < 0
    ) {
      toast.error(
        "Stock must be a valid non-negative whole number"
      );
      return;
    }

    // Wholesale validations
    if (wholesaleEnabled) {
      if (
        !Number.isFinite(wholesalePrice) ||
        wholesalePrice <= 0
      ) {
        toast.error("Please enter a valid wholesale price");
        return;
      }

      if (wholesalePrice >= price) {
        toast.error(
          "Wholesale price must be less than retail price"
        );
        return;
      }

      if (
        !Number.isSafeInteger(minimumOrderQuantity) ||
        minimumOrderQuantity < 2
      ) {
        toast.error(
          "Minimum wholesale order quantity must be at least 2"
        );
        return;
      }
    }

    // Product payload
    const payload = {
      name: formData.name.trim(),
      category: formData.category,
      price,
      description: formData.description.trim(),
      stock,
      isWholesaleAvailable: wholesaleEnabled,
    };

    if (wholesaleEnabled) {
      payload.wholesalePrice = wholesalePrice;
      payload.minimumOrderQuantity = minimumOrderQuantity;
    }

    try {
      await createProduct(payload).unwrap();

      toast.success("Product Created Successfully");

      setFormData(initialFormData);
    } catch (err) {
      console.error(err);

      const message = err?.data?.message;

      toast.error(
        Array.isArray(message)
          ? message.join(", ")
          : message || "Failed to create product"
      );
    }
  };

  const inputClass =
    "w-full p-3.5 text-sm text-neutral-900 bg-white border border-neutral-300 rounded-xl outline-none focus:border-black focus:ring-1 focus:ring-black transition-all duration-200";

  const labelClass =
    "text-xs font-semibold text-neutral-700 tracking-wide uppercase";

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Product Information */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

        {/* Product Name */}
        <motion.div className="min-w-0 space-y-1.5">
          <label htmlFor="name" className={labelClass}>
            Product Name
          </label>

          <input
            id="name"
            type="text"
            name="name"
            placeholder="e.g. Wireless Headphones"
            value={formData.name}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </motion.div>

        {/* Product Category */}
        <motion.div className="min-w-0 space-y-1.5">
          <label htmlFor="category" className={labelClass}>
            Product Category
          </label>

          <div className="relative">
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={`${inputClass} appearance-none cursor-pointer pr-10 ${
                formData.category ? "" : "text-neutral-500"
              }`}
              required
            >
              <option value="" disabled>
                Select a category
              </option>

              {PRODUCT_CATEGORIES.map(({ value, label }) => (
                <option
                  key={value}
                  value={value}
                  className="text-neutral-900"
                >
                  {label}
                </option>
              ))}
            </select>

            <ChevronDown
              className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
              aria-hidden="true"
            />
          </div>
        </motion.div>

        {/* Retail Price */}
        <motion.div className="min-w-0 space-y-1.5">
          <label htmlFor="price" className={labelClass}>
            Retail Price
          </label>

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-neutral-500">
              Rs.
            </span>

            <input
              id="price"
              type="number"
              name="price"
              placeholder="0.00"
              value={formData.price}
              onChange={handleChange}
              step="0.01"
              min="0.01"
              className={`${inputClass} pl-12`}
              required
            />
          </div>
        </motion.div>

        {/* Stock Quantity */}
        <motion.div className="min-w-0 space-y-1.5">
          <label htmlFor="stock" className={labelClass}>
            Stock Quantity
          </label>

          <div className="relative">
            <input
              id="stock"
              type="number"
              name="stock"
              placeholder="e.g. 500"
              value={formData.stock}
              onChange={handleChange}
              min="0"
              step="1"
              className={`${inputClass} pr-16`}
              required
            />

            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-neutral-500">
              Units
            </span>
          </div>

          <p className="text-xs text-neutral-500">
            Total available product inventory.
          </p>
        </motion.div>
      </div>

      {/* Product Description */}
      <motion.div className="space-y-1.5">
        <label htmlFor="description" className={labelClass}>
          Description
        </label>

        <textarea
          id="description"
          name="description"
          placeholder="Provide key features, specifications and details about the product..."
          value={formData.description}
          onChange={handleChange}
          rows={4}
          className={`${inputClass} resize-none leading-relaxed`}
          required
        />
      </motion.div>

      {/* Wholesale Configuration */}
      {canSellWholesale && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50"
        >

          {/* Wholesale Toggle */}
          <div className="flex items-center justify-between gap-5 p-5 sm:p-6">
            <div className="min-w-0">
              <h3 className="text-base font-bold tracking-tight text-neutral-950">
                Wholesale Availability
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-neutral-500 sm:text-sm">
                Enable bulk purchasing at a discounted price
                for eligible businesses.
              </p>
            </div>

            <label className="relative inline-flex shrink-0 cursor-pointer items-center">
              <input
                type="checkbox"
                name="isWholesaleAvailable"
                checked={wholesaleEnabled}
                onChange={handleChange}
                aria-label="Wholesale availability"
                role="switch"
                className="peer sr-only"
              />

              <div
                className="h-7 w-12 rounded-full bg-neutral-300
                  transition-colors duration-300
                  peer-checked:bg-black
                  after:absolute after:left-1 after:top-1
                  after:h-5 after:w-5 after:rounded-full
                  after:bg-white after:shadow-sm
                  after:transition-transform after:duration-300
                  after:content-['']
                  peer-checked:after:translate-x-5
                  peer-focus-visible:ring-2
                  peer-focus-visible:ring-neutral-500
                  peer-focus-visible:ring-offset-2"
              />
            </label>
          </div>

          {/* Wholesale Inputs */}
          <AnimatePresence>
            {wholesaleEnabled && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="space-y-5 border-t border-neutral-200 p-5 sm:p-6">

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                    {/* Wholesale Price */}
                    <div className="min-w-0 space-y-2">
                      <label
                        htmlFor="wholesalePrice"
                        className={labelClass}
                      >
                        Wholesale Price
                      </label>

                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-neutral-500">
                          Rs.
                        </span>

                        <input
                          id="wholesalePrice"
                          type="number"
                          name="wholesalePrice"
                          value={formData.wholesalePrice}
                          onChange={handleChange}
                          placeholder="0.00"
                          min="0.01"
                          step="0.01"
                          className={`${inputClass} pl-12`}
                          required={wholesaleEnabled}
                        />
                      </div>

                      <p className="text-xs text-neutral-500">
                        Price per unit for bulk purchases.
                      </p>
                    </div>

                    {/* Minimum Order Quantity */}
                    <div className="min-w-0 space-y-2">
                      <label
                        htmlFor="minimumOrderQuantity"
                        className={labelClass}
                      >
                        Minimum Order Quantity
                      </label>

                      <div className="relative">
                        <input
                          id="minimumOrderQuantity"
                          type="number"
                          name="minimumOrderQuantity"
                          value={formData.minimumOrderQuantity}
                          onChange={handleChange}
                          placeholder="50"
                          min="2"
                          step="1"
                          className={`${inputClass} pr-16`}
                          required={wholesaleEnabled}
                        />

                        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-neutral-500">
                          Units
                        </span>
                      </div>

                      <p className="text-xs text-neutral-500">
                        Minimum units required for a wholesale order.
                      </p>
                    </div>

                  </div>

                  {/* Wholesale Buyer Information */}
                  <div className="rounded-xl border border-neutral-200 bg-white px-4 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                      Eligible Wholesale Buyers
                    </p>

                    <p className="mt-1.5 text-sm font-semibold text-neutral-900">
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

                  {/* Discount Preview */}
                  {Number(formData.wholesalePrice) > 0 &&
                    Number(formData.wholesalePrice) <
                      Number(formData.price) && (
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
                        <span className="text-sm font-medium text-green-800">
                          Wholesale Discount
                        </span>

                        <span className="text-sm font-bold text-green-700">
                          {(
                            ((Number(formData.price) -
                              Number(formData.wholesalePrice)) /
                              Number(formData.price)) *
                            100
                          ).toFixed(1)}
                          % OFF
                        </span>
                      </div>
                    )}

                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Submit Button */}
      <motion.button
        type="submit"
        disabled={isLoading || userLoading}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-black bg-black px-6 py-3.5 text-sm font-medium tracking-wide text-white shadow-md transition-all duration-300 hover:bg-neutral-800 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? (
          <span>Creating Product...</span>
        ) : (
          <>
            <Plus
              className="h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>Create Product Listing</span>
          </>
        )}
      </motion.button>
    </motion.form>
  );
};

export default CreateProductForm;
