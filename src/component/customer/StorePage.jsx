import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  ShoppingBag,
  Store,
  LayoutGrid,
  Headphones,
  Watch,
  Speaker,
  BatteryCharging,
  Smartphone,
  Monitor,
  Package,
} from "lucide-react";

import { useGetAllProductsQuery } from "../../feature/product/productApi";
import { useSelector } from "react-redux";
import { PRODUCT_CATEGORIES } from "../../component/seller/ProductCategory";

// Category Icons
const categoryIcons = {
  personal_audio: Headphones,
  smart_wearables: Watch,
  speakers: Speaker,
  power_and_charging: BatteryCharging,
  mobile_accessories: Smartphone,
  computer_accessories: Monitor,
  other: Package,
};

// Group products according to their categories
const getCategoryGroups = (products) => {
  const groups = new Map(
    PRODUCT_CATEGORIES.map((category) => [
      category.value,
      {
        ...category,
        products: [],
      },
    ])
  );

  products.forEach((product) => {
    const category =
      groups.get(product.category) || groups.get("other");

    category.products.push(product);
  });

  // Only return categories containing products
  return [...groups.values()].filter(
    (category) => category.products.length > 0
  );
};

const StorePage = () => {
  const { sellerId } = useParams();
  const navigate = useNavigate();

  const { token } = useSelector((state) => state.auth);
  const isLoggedIn = Boolean(token);

  const [selectedCategory, setSelectedCategory] =
    useState("all");

  // Reset category when switching stores
  useEffect(() => {
    setSelectedCategory("all");
  }, [sellerId]);

  const {
    data: products = [],
    isLoading,
    isError,
    refetch,
  } = useGetAllProductsQuery();

  // Public marketplace: only brands and retailers
  const storeProducts = products.filter(
    (product) =>
      String(product.seller?.id) === String(sellerId) &&
      ["brand", "retailer"].includes(
        product.seller?.sellerApplication?.businessType
      )
  );

  // Get categories belonging to this store
  const categoryGroups = getCategoryGroups(storeProducts);

  // Ensure selected category is available
  const activeCategory = categoryGroups.some(
    (category) => category.value === selectedCategory
  )
    ? selectedCategory
    : "all";

  // Filter product groups by selected category
  const visibleGroups =
    activeCategory === "all"
      ? categoryGroups
      : categoryGroups.filter(
          (category) => category.value === activeCategory
        );

  // Calculate visible product count
  const visibleProductCount = visibleGroups.reduce(
    (total, category) => total + category.products.length,
    0
  );

  // Category filter buttons
  const categoryFilters = [
    {
      value: "all",
      label: "All Products",
      count: storeProducts.length,
    },

    ...categoryGroups.map((category) => ({
      value: category.value,
      label: category.label,
      count: category.products.length,
    })),
  ];

  // Store Information
  const storeApplication =
    storeProducts[0]?.seller?.sellerApplication;

  const storeName =
    storeApplication?.storeName || "PriceTag Store";

  const storeDescription = storeApplication?.storeDescription;
  const storeLogo = storeApplication?.logo;
  const storeCoverImage = storeApplication?.coverImage;
  const businessType = storeApplication?.businessType;

  const handleStoreClick = (productId) => {
    if (isLoggedIn) {
      navigate(`/product/${productId}`);
    } else {
      navigate("/login");
    }
  };

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-PK", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* =========================
          STORE HERO
      ========================== */}

      <section
        className="relative overflow-hidden bg-neutral-950 text-white"
        style={
          storeCoverImage
            ? {
                backgroundImage: `
                  linear-gradient(
                    90deg,
                    rgba(0,0,0,0.88),
                    rgba(0,0,0,0.35)
                  ),
                  linear-gradient(
                    0deg,
                    rgba(0,0,0,0.65),
                    transparent
                  ),
                  url("${storeCoverImage}")
                `,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
      >
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">

          {/* Back Button */}
          <motion.button
            type="button"
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/20 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/15"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Marketplace
          </motion.button>

          {/* Store Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mt-14 flex flex-col items-start justify-between gap-8 sm:mt-20 lg:flex-row lg:items-end"
          >
            <div className="min-w-0 max-w-3xl">

              <div className="flex items-center gap-4 sm:gap-6">

                {/* Store Logo */}
                <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white text-neutral-950 shadow-xl sm:h-28 sm:w-28">

                  {/* Fallback Initial */}
                  <span className="text-3xl font-black">
                    {storeName.charAt(0).toUpperCase()}
                  </span>

                  {storeLogo && (
                    <img
                      src={storeLogo}
                      alt={`${storeName} logo`}
                      className="absolute inset-0 h-full w-full bg-white object-contain p-2"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  )}

                </div>

                {/* Store Identity */}
                <div className="min-w-0">

                  {/* Business Type */}
                  {businessType && (
                    <p className="mb-2 flex items-center gap-2 text-sm font-medium capitalize text-neutral-300">
                      <Store className="h-4 w-4 shrink-0" />

                      {businessType}
                    </p>
                  )}

                  {/* Store Name */}
                  <h1 className="break-words text-3xl font-black tracking-tight sm:text-5xl lg:text-6xl">
                    {isLoading
                      ? "Loading store..."
                      : storeName}
                  </h1>

                </div>
              </div>

              {/* Store Description */}
              {storeDescription && (
                <p className="mt-6 max-w-2xl text-sm leading-relaxed text-neutral-200 sm:text-base">
                  {storeDescription}
                </p>
              )}

            </div>

            {/* Total Store Products */}
            {!isLoading &&
              !isError &&
              storeProducts.length > 0 && (
                <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/15 bg-black/20 px-5 py-3 backdrop-blur-md">

                  <ShoppingBag className="h-5 w-5 text-white" />

                  <div>
                    <p className="text-xl font-bold">
                      {storeProducts.length}
                    </p>

                    <p className="text-xs text-neutral-300">
                      Products
                    </p>
                  </div>

                </div>
              )}

          </motion.div>
        </div>
      </section>

      {/* =========================
          STORE PRODUCTS
      ========================== */}

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">

            <div>
              <h2 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
                Store Collection
              </h2>

              <p className="mt-2 text-sm text-neutral-500">
                Explore products available from this store.
              </p>
            </div>

            {/* Filtered Product Count */}
            {!isLoading && !isError && (
              <p
                aria-live="polite"
                className="text-sm font-medium text-neutral-500"
              >
                Showing {visibleProductCount} of{" "}
                {storeProducts.length}{" "}
                {storeProducts.length === 1
                  ? "product"
                  : "products"}
              </p>
            )}

          </div>

          {/* =========================
              CATEGORY FILTER
          ========================== */}

          {!isLoading &&
            !isError &&
            storeProducts.length > 0 && (

              <div className="mb-10 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-6">

                {/* Category Section Title */}
                <h3 className="mb-4 text-sm font-bold text-neutral-950">
                  Shop by Category
                </h3>

                {/* Responsive Category Filters */}
                <div
                  role="group"
                  aria-label="Filter store products by category"
                  className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3"
                >

                  {categoryFilters.map((category) => {
                    const Icon =
                      category.value === "all"
                        ? LayoutGrid
                        : categoryIcons[category.value] ||
                          Package;

                    const isActive =
                      activeCategory === category.value;

                    return (
                      <button
                        key={category.value}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() =>
                          setSelectedCategory(category.value)
                        }
                        className={`flex min-w-0 items-center gap-2 rounded-xl border px-3 py-3 text-left text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 sm:px-4 sm:text-sm ${
                          isActive
                            ? "border-neutral-950 bg-neutral-950 text-white"
                            : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-400 hover:bg-white hover:text-neutral-950"
                        }`}
                      >

                        {/* Category Icon */}
                        <Icon
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0"
                        />

                        {/* Category Name */}
                        <span className="min-w-0 flex-1 break-words">
                          {category.label}
                        </span>

                        {/* Category Product Count */}
                        <span
                          className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                            isActive
                              ? "bg-white/15 text-white"
                              : "bg-neutral-200 text-neutral-600"
                          }`}
                        >
                          {category.count}
                        </span>

                      </button>
                    );
                  })}

                </div>
              </div>
            )}

          {/* =========================
              LOADING STATE
          ========================== */}

          {isLoading ? (

            <div className="flex flex-col items-center justify-center py-24">

              <div className="h-10 w-10 animate-spin rounded-full border-4 border-neutral-200 border-t-neutral-900" />

              <p className="mt-4 text-sm font-medium text-neutral-500">
                Loading store products...
              </p>

            </div>

          ) : isError || storeProducts.length === 0 ? (

            /* =========================
               EMPTY / ERROR STATE
            ========================== */

            <div className="mx-auto max-w-lg rounded-2xl border border-neutral-200 bg-white px-6 py-16 text-center">

              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-950 text-white">
                <ShoppingBag className="h-6 w-6" />
              </div>

              <h3 className="text-xl font-bold text-neutral-950">
                {isError
                  ? "Unable to Load Products"
                  : "No Products Available"}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                {isError
                  ? "Please try again."
                  : "This store has no products available in the public marketplace."}
              </p>

              <button
                type="button"
                onClick={() =>
                  isError ? refetch() : navigate("/")
                }
                className="mt-6 rounded-xl bg-neutral-950 px-6 py-3 text-sm font-semibold text-white hover:bg-neutral-800"
              >
                {isError
                  ? "Try Again"
                  : "Continue Shopping"}
              </button>

            </div>

          ) : (

            /* =========================
               CATEGORY-WISE COLLECTIONS
            ========================== */

            <div className="space-y-12 sm:space-y-16">

              {visibleGroups.map((category) => {

                const Icon =
                  categoryIcons[category.value] || Package;

                return (
                  <section
                    key={category.value}
                    aria-labelledby={`store-category-${category.value}`}
                  >

                    {/* Category Heading */}
                    <div className="mb-6 flex items-center gap-3 border-b border-neutral-200 pb-4">

                      {/* Category Icon */}
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-950">

                        <Icon
                          aria-hidden="true"
                          className="h-6 w-6"
                        />

                      </div>

                      {/* Category Information */}
                      <div className="min-w-0">

                        <h3
                          id={`store-category-${category.value}`}
                          className="text-xl font-bold tracking-tight text-neutral-950 sm:text-2xl"
                        >
                          {category.label}
                        </h3>

                        <p className="mt-0.5 text-xs font-medium text-neutral-500">
                          {category.products.length}{" "}
                          {category.products.length === 1
                            ? "product"
                            : "products"}
                        </p>

                      </div>

                    </div>

                    {/* =========================
                        PRODUCT GRID
                    ========================== */}

                    <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                      {category.products.map((product) => {

                        const image =
                          product.images?.[0]?.image;

                        return (
                          <motion.div
                            key={product.id}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            whileHover={{ y: -5 }}
                            transition={{ duration: 0.25 }}
                            className="group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-shadow hover:shadow-xl"
                          >

                            {/* Product Image */}
                            <button
                              type="button"
                              onClick={() =>
                                handleStoreClick(product.id)
                              }
                              aria-label={`View ${product.name}`}
                              className="relative aspect-square w-full overflow-hidden bg-neutral-100"
                            >

                              {/* Image Fallback */}
                              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-neutral-400">

                                <ShoppingBag className="h-8 w-8" />

                                <span className="text-xs font-medium">
                                  No Image Available
                                </span>

                              </div>

                              {image && (
                                <img
                                  src={image}
                                  alt={product.name}
                                  loading="lazy"
                                  className="absolute inset-0 h-full w-full bg-neutral-100 object-cover transition-transform duration-500 group-hover:scale-105"
                                  onError={(e) => {
                                    e.currentTarget.style.display =
                                      "none";
                                  }}
                                />
                              )}

                              {/* Hover Action */}
                              <div className="absolute inset-x-0 bottom-0 translate-y-2 p-4 opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">

                                <div className="rounded-xl bg-white/95 py-3 text-center text-xs font-bold text-neutral-950 shadow-lg">
                                  View Product →
                                </div>

                              </div>

                            </button>

                            {/* =========================
                                PRODUCT DETAILS
                            ========================== */}

                            <div className="flex flex-1 flex-col p-5">

                              {/* Store Name */}
                              <p className="mb-2 truncate text-xs font-medium text-neutral-500">
                                {storeName}
                              </p>

                              {/* Product Name */}
                              <h4 className="line-clamp-1 text-lg font-bold leading-snug text-neutral-950">
                                {product.name}
                              </h4>

                              {/* Product Description */}
                              <p className="mt-2 mb-5 h-10 line-clamp-2 text-sm leading-5 text-neutral-500">
                                {product.description}
                              </p>

                              {/* Price & Buy Button */}
                              <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-neutral-100 pt-4">

                                {/* Retail Price */}
                                <div>

                                  <p className="mb-1 text-xs font-medium text-neutral-500">
                                    Retail Price
                                  </p>

                                  <span className="text-lg font-black text-neutral-950">
                                    Rs. {formatPrice(product.price)}
                                  </span>

                                </div>

                                {/* Buy Button */}
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleStoreClick(product.id)
                                  }
                                  className="rounded-xl bg-neutral-950 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
                                >
                                  Buy Now
                                </button>

                              </div>

                            </div>
                          </motion.div>
                        );
                      })}

                    </div>
                  </section>
                );
              })}

            </div>
          )}

        </div>
      </section>
    </div>
  );
};

export default StorePage;