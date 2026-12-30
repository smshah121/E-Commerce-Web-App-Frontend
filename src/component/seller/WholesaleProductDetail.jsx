import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Boxes,
  Briefcase,
  CheckCircle2,
  ImageOff,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
  Store,
  Tag,
} from "lucide-react";

import { useGetCurrentUserQuery } from "../../feature/user/userApi";
import { useGetWholesaleProductsQuery } from "../../feature/product/productApi";
import { addToCart } from "../../feature/cart/cartSlice";
import { PRODUCT_CATEGORIES } from "../../component/seller/ProductCategory";

const formatPrice = (value) =>
  value == null || !Number.isFinite(Number(value))
    ? "—"
    : "Rs. " + Number(value).toLocaleString("en-PK", {
        maximumFractionDigits: 2,
      });

// Wholesaler -> Brand | Retailer -> Wholesaler
function getSupplierType(user) {
  if (user?.role !== "seller" || !user?.id) return null;
  if (user.businessType === "wholesaler") return "brand";
  if (user.businessType === "retailer") return "wholesaler";
  return null;
}

// Only use a product returned by the authorized wholesale endpoint.
function findEligibleProduct(data, productId, buyerId, supplierType) {
  if (!Array.isArray(data) || !supplierType) return undefined;

  return data.find(
    (product) =>
      String(product.id) === String(productId) &&
      product.isWholesaleAvailable === true &&
      product.seller?.id != null &&
      String(product.seller.id) !== String(buyerId) &&
      product.seller?.sellerApplication?.businessType === supplierType
  );
}

function Photo({ src, alt, className = "" }) {
  const [failed, setFailed] = useState(null);

  return src && failed !== src ? (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(src)}
      className={"h-full w-full object-contain " + className}
    />
  ) : (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-neutral-400">
      <ImageOff aria-hidden="true" className="h-8 w-8" />
      <span className="px-2 text-center text-xs">
        Image unavailable
      </span>
    </div>
  );
}

const WholesaleProductDetail = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { token } = useSelector((state) => state.auth);
  const isLoggedIn = Boolean(token);

  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(null);
  const [addedToCart, setAddedToCart] = useState(false);
  const feedbackTimer = useRef(null);

  // Current business profile
  const {
    currentData: user,
    isLoading: userLoading,
    isFetching: userFetching,
    isError: userError,
    refetch: refetchUser,
  } = useGetCurrentUserQuery(undefined, {
    skip: !isLoggedIn,
    refetchOnMountOrArgChange: true,
  });

  const supplierType = getSupplierType(user);

  const canBuyWholesale =
    isLoggedIn &&
    Boolean(supplierType) &&
    !userError &&
    !userFetching;

  const validProductId =
    /^\d+$/.test(productId || "") &&
    Number.isSafeInteger(Number(productId)) &&
    Number(productId) > 0;

  // Reuse the same protected query as the Wholesale Market.
  const {
    currentData: products,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetWholesaleProductsQuery(
    {
      buyerId: user?.id,
      supplierType,
    },
    {
      skip: !canBuyWholesale || !validProductId,
      refetchOnMountOrArgChange: true,
    }
  );

  const product = canBuyWholesale
    ? findEligibleProduct(
        products,
        productId,
        user.id,
        supplierType
      )
    : undefined;

  useEffect(() => {
    setSelectedImage("");
    setQuantity(null);
    setAddedToCart(false);

    return () => clearTimeout(feedbackTimer.current);
  }, [productId, user?.id]);

  const images = (product?.images || [])
    .map((image) => image?.image)
    .filter(Boolean);

  const activeImage = images.includes(selectedImage)
    ? selectedImage
    : images[0];

  const supplier = product?.seller?.sellerApplication;

  const category = PRODUCT_CATEGORIES.find(
    (item) => item.value === product?.category
  );

  // Wholesale pricing, MOQ and stock
  const wholesalePrice = Number(product?.wholesalePrice);
  const retailPrice = Number(product?.price);
  const minimumOrderQuantity = Number(
    product?.minimumOrderQuantity
  );
  const stock = Number(product?.stock);

  const validPrice =
    Number.isFinite(wholesalePrice) &&
    wholesalePrice > 0 &&
    Number.isFinite(retailPrice) &&
    wholesalePrice < retailPrice;

  const validMoq =
    Number.isSafeInteger(minimumOrderQuantity) &&
    minimumOrderQuantity >= 2;

  const validStock =
    product?.stock != null &&
    product.stock !== "" &&
    Number.isSafeInteger(stock) &&
    stock >= 0;

  const enoughStock =
    validStock &&
    validMoq &&
    stock >= minimumOrderQuantity;

  // Initial quantity is the supplier's actual MOQ.
  const quantityValue =
    quantity ??
    (validMoq ? String(minimumOrderQuantity) : "");

  const selectedQuantity = Number(quantityValue);

  const validQuantity =
    quantityValue !== "" &&
    Number.isSafeInteger(selectedQuantity) &&
    selectedQuantity >= minimumOrderQuantity &&
    selectedQuantity <= stock;

  // Calculate product subtotal in paisa.
  const subtotalPaisa =
    validPrice && validQuantity
      ? Math.round(wholesalePrice * 100) * selectedQuantity
      : 0;

  const validSubtotal =
    Number.isSafeInteger(subtotalPaisa) &&
    subtotalPaisa > 0;

  const canOrder =
    Boolean(product) &&
    canBuyWholesale &&
    !isError &&
    !isFetching &&
    validPrice &&
    validMoq &&
    enoughStock &&
    validQuantity &&
    validSubtotal;

  const validationMessage =
    !validPrice || !validMoq
      ? "Wholesale terms are not configured correctly."
      : !validStock
        ? "Stock is not confirmed."
        : stock === 0
          ? "This product is currently sold out."
          : !enoughStock
            ? "Available stock is below the minimum order quantity."
            : !validQuantity
              ? `Enter a whole quantity between ${minimumOrderQuantity} and ${stock}.`
              : !validSubtotal
                ? "Order subtotal is not valid."
                : "";

  const handleDecrease = () => {
    if (!enoughStock) return;

    const current = validQuantity
      ? selectedQuantity
      : minimumOrderQuantity;

    setQuantity(
      String(Math.max(minimumOrderQuantity, current - 1))
    );
  };

  const handleIncrease = () => {
    if (!enoughStock) return;

    const current = validQuantity
      ? selectedQuantity
      : minimumOrderQuantity;

    setQuantity(
      String(Math.min(stock, current + 1))
    );
  };

  // Add product to cart using wholesale unit price.
  const addWholesaleItem = () => {
    if (!canOrder) return false;

    dispatch(
      addToCart({
        ...product,
        retailPrice,
        price: wholesalePrice,
        wholesalePrice,
        quantity: selectedQuantity,
        orderType: "b2b",
      })
    );

    return true;
  };

  const handleAddToCart = () => {
    if (!addWholesaleItem()) return;

    clearTimeout(feedbackTimer.current);
    setAddedToCart(true);

    feedbackTimer.current = setTimeout(
      () => setAddedToCart(false),
      2000
    );
  };

  const handleBuyNow = () => {
    if (!addWholesaleItem()) return;

    navigate("/checkout");
  };

  const backToMarket = () => {
    navigate("/seller-dashboard", {
      state: {
        initialView: "Wholesale Market",
      },
    });
  };

  // Login, role, loading and error states
  const loading =
    isLoggedIn &&
    (
      userLoading ||
      userFetching ||
      (
        canBuyWholesale &&
        validProductId &&
        (isLoading || (isFetching && !products))
      )
    );

  const errorTitle = !isLoggedIn
    ? "Sign in to continue"
    : userError
      ? "Unable to load your profile"
      : !supplierType
        ? "Wholesale access unavailable"
        : isError
          ? "Unable to load wholesale product"
          : "Wholesale product not found";

  // Loading State
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">

        <div role="status" className="text-center">

          <RefreshCw className="mx-auto mb-4 h-9 w-9 animate-spin text-neutral-500" />

          <p className="text-sm font-medium text-neutral-600">
            Loading wholesale product...
          </p>

        </div>
      </div>
    );
  }

  // Error and unauthorized access state
  if (
    !isLoggedIn ||
    userError ||
    !supplierType ||
    isError ||
    !product
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">

        <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-sm">

          <ShoppingBag className="mx-auto mb-4 h-10 w-10 text-neutral-400" />

          <h1 className="text-xl font-bold text-neutral-950">
            {errorTitle}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-neutral-500">
            {!isLoggedIn
              ? "Sign in with a retailer or wholesaler account."
              : !supplierType && !userError
                ? "Only eligible retailers and wholesalers can browse wholesale products."
                : userError || isError
                  ? "Please try again."
                  : "This product is not available from your permitted suppliers."}
          </p>

          <button
            type="button"
            onClick={
              !isLoggedIn
                ? () => navigate("/login")
                : userError
                  ? refetchUser
                  : isError
                    ? refetch
                    : () => navigate(-1)
            }
            className="mt-6 rounded-xl bg-neutral-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
          >
            {!isLoggedIn
              ? "Sign In"
              : userError || isError
                ? "Try Again"
                : "Go Back"}
          </button>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-950 antialiased">

      {/* =========================
          MARKETPLACE HEADER
      ========================== */}

      <header className="border-b border-neutral-200 bg-white">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">

          <Link
            to="/seller-dashboard"
            className="inline-flex items-center gap-2 text-xl font-black tracking-tight"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-neutral-950 text-white">

              <Tag
                className="h-5 w-5"
                aria-hidden="true"
              />

            </span>

            PriceTag

          </Link>

          <div className="flex items-center gap-2 text-sm font-medium capitalize text-neutral-600">

            <Briefcase
              className="h-4 w-4"
              aria-hidden="true"
            />

            {user.businessType}

          </div>

        </div>
      </header>

      {/* =========================
          MAIN PRODUCT SECTION
      ========================== */}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">

        {/* Back Button */}
        <button
          type="button"
          onClick={backToMarket}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-neutral-600 transition hover:text-black"
        >
          <ArrowLeft
            className="h-4 w-4"
            aria-hidden="true"
          />

          Back to Wholesale Market

        </button>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 items-start gap-8 rounded-3xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-6 lg:grid-cols-2 lg:gap-10 lg:p-8"
        >

          {/* =========================
              PRODUCT IMAGE GALLERY
          ========================== */}

          <div className="min-w-0 space-y-4">

            {/* Main Product Image */}
            <div className="grid aspect-square w-full place-items-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 p-4 sm:p-6">

              <Photo
                src={activeImage}
                alt={product.name}
              />

            </div>

            {/* Image Thumbnails */}
            {images.length > 1 && (

              <div className="flex gap-3 overflow-x-auto pb-2">

                {images.map((image, index) => (

                  <button
                    key={index}
                    type="button"
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={activeImage === image}
                    onClick={() => setSelectedImage(image)}
                    className={`grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border bg-neutral-50 p-1 transition-all sm:h-20 sm:w-20 ${
                      activeImage === image
                        ? "border-neutral-950 ring-1 ring-neutral-950"
                        : "border-neutral-200 hover:border-neutral-400"
                    }`}
                  >

                    <Photo
                      src={image}
                      alt=""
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

            {/* Wholesale Badge and Availability */}
            <div>

              <div className="mb-3 flex flex-wrap items-center gap-2">

                <span className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 px-3 py-1.5 text-xs font-semibold text-white">

                  <Boxes
                    className="h-4 w-4"
                    aria-hidden="true"
                  />

                  Wholesale

                </span>

                <span
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                    enoughStock && validPrice
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-amber-200 bg-amber-50 text-amber-800"
                  }`}
                >
                  {enoughStock && validPrice
                    ? "Available for bulk orders"
                    : "Unavailable for bulk orders"}
                </span>

              </div>

              {/* Product Name */}
              <h1 className="break-words text-3xl font-black leading-tight tracking-tight sm:text-4xl">
                {product.name}
              </h1>

            </div>

            {/* =========================
                CATEGORY & SUPPLIER
            ========================== */}

            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">

              {/* Product Category */}
              <div className="min-w-0 rounded-xl border border-neutral-200 bg-neutral-50 p-4">

                <dt className="flex items-center gap-2 text-xs font-medium text-neutral-500">

                  <Tag
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />

                  Category

                </dt>

                <dd className="mt-2 break-words text-sm font-bold">
                  {category?.label || "Other"}
                </dd>

              </div>

              {/* Supplier Store */}
              <div className="min-w-0 rounded-xl border border-neutral-200 bg-neutral-50 p-4">

                <dt className="flex items-center gap-2 text-xs font-medium text-neutral-500">

                  <Store
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />

                  Supplier Store

                </dt>

                <dd className="mt-2 break-words text-sm font-bold">
                  {supplier?.storeName || "Not available"}
                </dd>

              </div>

              {/* Supplier Business Type */}
              <div className="min-w-0 rounded-xl border border-neutral-200 bg-neutral-50 p-4">

                <dt className="flex items-center gap-2 text-xs font-medium text-neutral-500">

                  <Briefcase
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />

                  Business Type

                </dt>

                <dd className="mt-2 break-words text-sm font-bold capitalize">
                  {supplier?.businessType || "Not available"}
                </dd>

              </div>

            </dl>

            {/* Product Description */}
            <div>

              <h2 className="mb-2 text-sm font-bold">
                Product Description
              </h2>

              <p className="whitespace-pre-line break-words text-sm leading-relaxed text-neutral-600 sm:text-base">
                {product.description ||
                  "No description provided."}
              </p>

            </div>

            {/* =========================
                WHOLESALE PRICING
            ========================== */}

            <div className="overflow-hidden rounded-2xl border border-neutral-200">

              {/* Wholesale Price */}
              <div className="bg-neutral-950 p-5 text-white sm:p-6">

                <p className="text-xs font-medium uppercase tracking-wider text-neutral-400">
                  Wholesale Price / Unit
                </p>

                <p className="mt-2 break-words text-3xl font-black">
                  {validPrice
                    ? formatPrice(wholesalePrice)
                    : "Not available"}
                </p>

                {validPrice && (

                  <p className="mt-2 text-xs text-neutral-400">
                    Retail price: {formatPrice(retailPrice)}
                  </p>

                )}

              </div>

              {/* MOQ & Stock */}
              <dl className="grid grid-cols-2 divide-x divide-neutral-200 bg-neutral-50">

                {/* Minimum Order Quantity */}
                <div className="min-w-0 p-4 sm:p-5">

                  <dt className="text-xs font-medium text-neutral-500">
                    Minimum Order Quantity
                  </dt>

                  <dd className="mt-2 break-words text-lg font-bold">
                    {validMoq
                      ? minimumOrderQuantity.toLocaleString("en-PK") +
                        " units"
                      : "Not set"}
                  </dd>

                </div>

                {/* Available Stock */}
                <div className="min-w-0 p-4 sm:p-5">

                  <dt className="text-xs font-medium text-neutral-500">
                    Available Stock
                  </dt>

                  <dd className="mt-2 break-words text-lg font-bold">
                    {validStock
                      ? stock.toLocaleString("en-PK") + " units"
                      : "Not set"}
                  </dd>

                </div>

              </dl>

            </div>

            {/* =========================
                BULK QUANTITY SELECTOR
            ========================== */}

            <div className="rounded-2xl border border-neutral-200 p-4 sm:p-5">

              <div className="flex flex-wrap items-center justify-between gap-4">

                <div>

                  <label
                    htmlFor="wholesale-quantity"
                    className="text-sm font-bold"
                  >
                    Order Quantity
                  </label>

                  {validMoq && (

                    <p className="mt-1 text-xs text-neutral-500">
                      Minimum {minimumOrderQuantity} units per order
                    </p>

                  )}

                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-1 rounded-xl border border-neutral-200 p-1">

                  {/* Decrease Quantity */}
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={handleDecrease}
                    disabled={
                      !enoughStock ||
                      selectedQuantity <= minimumOrderQuantity
                    }
                    className="grid h-9 w-9 place-items-center rounded-lg hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>

                  {/* Quantity Input */}
                  <input
                    id="wholesale-quantity"
                    type="number"
                    inputMode="numeric"
                    min={
                      validMoq
                        ? minimumOrderQuantity
                        : undefined
                    }
                    max={
                      validStock
                        ? stock
                        : undefined
                    }
                    step="1"
                    value={quantityValue}
                    onChange={(e) => setQuantity(e.target.value)}
                    disabled={!enoughStock}
                    aria-invalid={enoughStock && !validQuantity}
                    className="w-20 rounded-lg bg-neutral-50 px-2 py-2 text-center text-sm font-bold outline-none focus:ring-1 focus:ring-neutral-950"
                  />

                  {/* Increase Quantity */}
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={handleIncrease}
                    disabled={
                      !enoughStock ||
                      selectedQuantity >= stock
                    }
                    className="grid h-9 w-9 place-items-center rounded-lg hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>

                </div>

              </div>

              {/* Validation Message */}
              {validationMessage && (

                <p
                  role="status"
                  className="mt-3 text-sm font-medium text-amber-800"
                >
                  {validationMessage}
                </p>

              )}

              {isFetching && (

                <p className="mt-3 text-xs text-neutral-500">
                  Checking wholesale availability...
                </p>

              )}

              {/* Dynamic Order Subtotal */}
              <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-neutral-200 pt-4">

                <div>

                  <p className="text-sm font-semibold">
                    Order Subtotal
                  </p>

                  <p className="mt-1 text-xs text-neutral-500">
                    Before shipping and tax
                  </p>

                </div>

                <p
                  aria-live="polite"
                  className="break-words text-2xl font-black tracking-tight"
                >
                  {validSubtotal
                    ? formatPrice(subtotalPaisa / 100)
                    : "—"}
                </p>

              </div>

            </div>

            {/* =========================
                PURCHASE ACTIONS
            ========================== */}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              {/* Add to Cart */}
              <motion.button
                type="button"
                disabled={!canOrder}
                onClick={handleAddToCart}
                whileTap={
                  canOrder
                    ? { scale: 0.98 }
                    : undefined
                }
                className="flex items-center justify-center gap-2 rounded-xl border-2 border-neutral-950 bg-white px-4 py-3.5 text-sm font-bold text-neutral-950 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {addedToCart ? (

                  <>
                    <CheckCircle2
                      className="h-5 w-5"
                      aria-hidden="true"
                    />

                    Added to Cart
                  </>

                ) : (

                  <>
                    <ShoppingCart
                      className="h-5 w-5"
                      aria-hidden="true"
                    />

                    Add to Cart
                  </>

                )}

              </motion.button>

              {/* Buy Now */}
              <motion.button
                type="button"
                disabled={!canOrder}
                onClick={handleBuyNow}
                whileTap={
                  canOrder
                    ? { scale: 0.98 }
                    : undefined
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-neutral-950 px-4 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
              >

                <ShoppingBag
                  className="h-5 w-5"
                  aria-hidden="true"
                />

                Buy Now

              </motion.button>

            </div>

          </div>

        </motion.div>

      </main>

    </div>
  );
};

export default WholesaleProductDetail;