
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import CustomerNavbar from "./NavbarCust";
import { AiOutlineShoppingCart } from "react-icons/ai";
import { FaArrowLeft } from "react-icons/fa";
import { MdCheckCircle } from "react-icons/md";

import {
  Tag,
  Store,
  Briefcase,
  ArrowUpRight,
  ImageOff,
} from "lucide-react";

import { useGetProductByIdQuery } from "../../feature/product/productApi";
import { addToCart } from "../../feature/cart/cartSlice";
import { PRODUCT_CATEGORIES } from "../../component/seller/ProductCategory";

const ProductDetail = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [quantity, setQuantity] = useState(1);
  const [addedToCartFeedback, setAddedToCartFeedback] =
    useState(false);

  const [selectedImage, setSelectedImage] = useState("");
  const feedbackTimer = useRef(null);

  const { token } = useSelector((state) => state.auth);
  const isLoggedIn = Boolean(token);

  // Fetch Product Details
  const {
    data: product,
    isLoading,
    error,
  } = useGetProductByIdQuery(productId);

  // =========================
  // PRODUCT IMAGES
  // =========================

  const allImages = useMemo(() => {
    return (product?.images || [])
      .map((image) => image?.image)
      .filter(Boolean);
  }, [product]);

  useEffect(() => {
    setSelectedImage((previous) =>
      allImages.includes(previous)
        ? previous
        : allImages[0] || ""
    );
  }, [allImages]);

  useEffect(() => {
    setQuantity(1);
    setAddedToCartFeedback(false);

    return () => clearTimeout(feedbackTimer.current);
  }, [productId]);

  // =========================
  // PRODUCT CATEGORY
  // =========================

  const category = PRODUCT_CATEGORIES.find(
    (item) => item.value === product?.category
  );

  // =========================
  // STORE INFORMATION
  // =========================

  const seller = product?.seller;
  const storeApplication = seller?.sellerApplication;

  const storeName = storeApplication?.storeName;
  const businessType = storeApplication?.businessType;

  // =========================
  // STOCK AVAILABILITY
  // =========================

  const stock = product?.stock;

  const hasStockValue =
    Number.isInteger(stock) && stock >= 0;

  const outOfStock = hasStockValue && stock === 0;

  const selectedQuantity =
    hasStockValue && stock > 0
      ? Math.min(quantity, stock)
      : quantity;

  const availability = outOfStock
    ? "Out of stock"
    : hasStockValue
      ? "In stock"
      : "Stock not specified";

  // Quantity Validation
  const handleQuantityChange = (e) => {
    const value = Math.max(
      1,
      parseInt(e.target.value, 10) || 1
    );

    setQuantity(
      hasStockValue && stock > 0
        ? Math.min(value, stock)
        : value
    );
  };

  // =========================
  // ADD TO CART
  // =========================

  const handleAddToCart = () => {
    if (!product || outOfStock) return;

    dispatch(
      addToCart({
        ...product,
        price: Number(product.price),
        quantity: selectedQuantity,
      })
    );

    setAddedToCartFeedback(true);

    clearTimeout(feedbackTimer.current);

    feedbackTimer.current = setTimeout(
      () => setAddedToCartFeedback(false),
      2000
    );
  };

  // =========================
  // BUY NOW
  // =========================

  const handleBuyNow = () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    if (!product || outOfStock) return;

    dispatch(
      addToCart({
        ...product,
        price: Number(product.price),
        quantity: selectedQuantity,
      })
    );

    navigate("/checkout");
  };

  // Format Product Price
  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-PK", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  // =========================
  // LOADING STATE
  // =========================

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">

        <div className="text-center">

          <motion.div
            animate={{ rotate: 360 }}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: "linear",
            }}
            className="mx-auto mb-5 h-12 w-12 rounded-full border-4 border-neutral-200 border-t-neutral-950"
          />

          <p className="text-sm font-medium text-neutral-500">
            Loading product details...
          </p>

        </div>

      </div>
    );
  }

  // =========================
  // ERROR & EMPTY STATE
  // =========================

  if (error || !product) {
    const message =
      error?.data?.message || error?.message;

    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">

        <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white px-6 py-12 text-center shadow-sm">

          <h2 className="text-xl font-bold text-neutral-950">
            {error
              ? "Unable to Load Product"
              : "Product Not Found"}
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-neutral-500">
            {error
              ? Array.isArray(message)
                ? message.join(", ")
                : message || "Please try again."
              : "The product you are looking for does not exist."}
          </p>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mx-auto mt-6 inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
          >
            <FaArrowLeft aria-hidden="true" />
            Go Back
          </button>

        </div>

      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-950">

      <CustomerNavbar />

      <main className="min-h-screen bg-neutral-50 pb-16 pt-20">

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

          {/* Back Button */}
          <motion.button
            type="button"
            onClick={() => navigate(-1)}
            whileHover={{ x: -5 }}
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-neutral-600 transition-colors hover:text-black"
          >

            <FaArrowLeft aria-hidden="true" />

            Back to Products

          </motion.button>

          {/* =========================
              PRODUCT DETAILS LAYOUT
          ========================== */}

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 items-start gap-8 rounded-3xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-6 lg:grid-cols-2 lg:gap-10 lg:p-8"
          >

            {/* =========================
                PRODUCT IMAGE GALLERY
            ========================== */}

            <div className="min-w-0 space-y-4">

              {/* Main Product Image */}
              <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">

                {/* Image Fallback */}
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-neutral-400">

                  <ImageOff
                    aria-hidden="true"
                    className="h-12 w-12"
                  />

                  <p className="text-sm font-medium">
                    No Image Available
                  </p>

                </div>

                {selectedImage && (
                  <img
                    key={selectedImage}
                    src={selectedImage}
                    alt={product.name}
                    className="absolute inset-0 h-full w-full bg-neutral-100 object-contain p-4 sm:p-6"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                )}

              </div>

              {/* Product Thumbnails */}
              {allImages.length > 1 && (

                <div className="flex gap-3 overflow-x-auto pb-2">

                  {allImages.map((image, index) => (

                    <button
                      key={index}
                      type="button"
                      onClick={() => setSelectedImage(image)}
                      aria-label={`View product image ${index + 1}`}
                      aria-pressed={selectedImage === image}
                      className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-neutral-50 transition-all sm:h-20 sm:w-20 ${
                        selectedImage === image
                          ? "border-neutral-950 ring-1 ring-neutral-950"
                          : "border-neutral-200 hover:border-neutral-500"
                      }`}
                    >

                      <ImageOff
                        aria-hidden="true"
                        className="absolute inset-0 m-auto h-5 w-5 text-neutral-400"
                      />

                      <img
                        src={image}
                        alt={`${product.name} view ${index + 1}`}
                        loading="lazy"
                        className="relative h-full w-full bg-neutral-50 object-contain p-1"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />

                    </button>

                  ))}

                </div>

              )}

            </div>

            {/* =========================
                PRODUCT INFORMATION
            ========================== */}

            <div className="min-w-0 space-y-6">

              {/* Product Title and Price */}
              <div className="space-y-4">

                <h1 className="break-words text-3xl font-black leading-tight tracking-tight text-neutral-950 sm:text-4xl">
                  {product.name}
                </h1>

                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-5">

                  {/* Retail Price */}
                  <div>

                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                      Retail Price
                    </p>

                    <p className="text-2xl font-black tracking-tight text-neutral-950 sm:text-3xl">
                      Rs. {formatPrice(product.price)}
                    </p>

                  </div>

                  {/* Stock Availability */}
                  <span
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                      outOfStock
                        ? "border-red-200 bg-red-50 text-red-700"
                        : hasStockValue
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-neutral-200 bg-neutral-50 text-neutral-600"
                    }`}
                  >
                    {availability}
                  </span>

                </div>

              </div>

              {/* =========================
                  CATEGORY & STORE DETAILS
              ========================== */}

              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">

                {/* Product Category */}
                <div className="min-w-0 rounded-xl border border-neutral-200 bg-neutral-50 p-4">

                  <dt className="flex items-center gap-2 text-xs font-semibold text-neutral-500">

                    <Tag
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0"
                    />

                    Category

                  </dt>

                  <dd className="mt-2 break-words text-sm font-bold text-neutral-950">

                    {category ? (

                      <Link
                        to={`/category/${category.value}`}
                        className="inline-flex items-center gap-1 hover:underline"
                      >

                        <span className="min-w-0">
                          {category.label}
                        </span>

                        <ArrowUpRight
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0"
                        />

                      </Link>

                    ) : (

                      "Other"

                    )}

                  </dd>

                </div>

                {/* Store Name */}
                <div className="min-w-0 rounded-xl border border-neutral-200 bg-neutral-50 p-4">

                  <dt className="flex items-center gap-2 text-xs font-semibold text-neutral-500">

                    <Store
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0"
                    />

                    Store Name

                  </dt>

                  <dd className="mt-2 break-words text-sm font-bold text-neutral-950">

                    {storeName && seller?.id ? (

                      <Link
                        to={`/store/${seller.id}`}
                        className="inline-flex items-center gap-1 hover:underline"
                      >

                        <span className="min-w-0">
                          {storeName}
                        </span>

                        <ArrowUpRight
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0"
                        />

                      </Link>

                    ) : (

                      storeName || "Not available"

                    )}

                  </dd>

                </div>

                {/* Seller Business Type */}
                <div className="min-w-0 rounded-xl border border-neutral-200 bg-neutral-50 p-4">

                  <dt className="flex items-center gap-2 text-xs font-semibold text-neutral-500">

                    <Briefcase
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0"
                    />

                    Business Type

                  </dt>

                  <dd className="mt-2 break-words text-sm font-bold capitalize text-neutral-950">

                    {businessType || "Not available"}

                  </dd>

                </div>

              </dl>

              {/* =========================
                  PRODUCT DESCRIPTION
              ========================== */}

              <div>

                <h2 className="mb-3 text-sm font-bold text-neutral-950">
                  Product Description
                </h2>

                <p className="whitespace-pre-line break-words text-sm leading-relaxed text-neutral-600 sm:text-base">
                  {product.description ||
                    "No description provided."}
                </p>

              </div>

              {/* =========================
                  ADDITIONAL INFORMATION
              ========================== */}

              <dl className="divide-y divide-neutral-100 rounded-xl border border-neutral-200 px-4 text-sm">

                {/* Brand - Only If Available */}
                {product.brand && (

                  <div className="flex flex-wrap justify-between gap-2 py-3">

                    <dt className="font-medium text-neutral-500">
                      Brand
                    </dt>

                    <dd className="break-words font-semibold text-neutral-950">
                      {product.brand}
                    </dd>

                  </div>

                )}

                {/* Available Stock */}
                <div className="flex flex-wrap justify-between gap-2 py-3">

                  <dt className="font-medium text-neutral-500">
                    Availability
                  </dt>

                  <dd className="font-semibold text-neutral-950">
                    {hasStockValue
                      ? `${stock} units available`
                      : availability}
                  </dd>

                </div>

                {/* Shipping */}
                <div className="flex flex-wrap justify-between gap-2 py-3">

                  <dt className="font-medium text-neutral-500">
                    Shipping
                  </dt>

                  <dd className="text-right font-medium text-neutral-950">
                    Free 2-day shipping to major cities
                  </dd>

                </div>

              </dl>

              {/* =========================
                  QUANTITY SELECTOR
              ========================== */}

              <div className="flex flex-wrap items-center gap-4">

                <label
                  htmlFor="quantity"
                  className="text-sm font-semibold text-neutral-950"
                >
                  Quantity
                </label>

                <input
                  type="number"
                  id="quantity"
                  min="1"
                  max={
                    hasStockValue && stock > 0
                      ? stock
                      : undefined
                  }
                  step="1"
                  disabled={outOfStock}
                  value={selectedQuantity}
                  onChange={handleQuantityChange}
                  className="w-24 rounded-xl border border-neutral-300 px-3 py-2.5 text-center text-sm font-semibold text-neutral-950 outline-none transition focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950 disabled:opacity-50"
                />

              </div>

              {/* =========================
                  PURCHASING ACTIONS
              ========================== */}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                {/* Add to Cart */}
                <motion.button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={outOfStock}
                  whileHover={{
                    scale: outOfStock ? 1 : 1.01,
                  }}
                  whileTap={{
                    scale: outOfStock ? 1 : 0.98,
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-3.5 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                    addedToCartFeedback
                      ? "border-neutral-800 bg-neutral-800 text-white"
                      : "border-neutral-950 bg-white text-neutral-950 hover:bg-neutral-100"
                  }`}
                >

                  {addedToCartFeedback ? (

                    <>
                      <MdCheckCircle className="text-xl" />
                      Added!
                    </>

                  ) : (

                    <>
                      <AiOutlineShoppingCart className="text-xl" />
                      Add to Cart
                    </>

                  )}

                </motion.button>

                {/* Buy Now */}
                <motion.button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={outOfStock}
                  whileHover={{
                    scale: outOfStock ? 1 : 1.01,
                  }}
                  whileTap={{
                    scale: outOfStock ? 1 : 0.98,
                  }}
                  className="rounded-xl border border-neutral-950 bg-neutral-950 px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
                >

                  {outOfStock
                    ? "Out of Stock"
                    : "Buy Now"}

                </motion.button>

              </div>

            </div>

          </motion.div>

        </div>

      </main>

    </div>
  );
};

export default ProductDetail;
