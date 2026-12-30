
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Boxes,
  ArrowRight,
  ChevronDown,
  ClipboardList,
  ImageOff,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Store,
  X,
} from "lucide-react";

import {
  useGetMyProductsQuery,
  useGetWholesaleProductsQuery,
} from "../../feature/product/productApi";

import { useGetCurrentUserQuery } from "../../feature/user/userApi";
import { PRODUCT_CATEGORIES } from "../../component/seller/ProductCategory";

import WelcomeBanner from "./WelcomeBanner";
import CreateProductForm from "./CreateProduct";
import UpdateProductForm from "./UpdateProductForm";
import AddProductImage from "./AddProductImage";
import DeleteImageButton from "./DeleteImageButton";
import DeleteProductButton from "./DeleteProductButton";
import ProductBuyersList from "./ProductBuyersList";
import OrderListForAdmin from "./OrderListForAdmin";

// =========================
// HELPERS
// =========================

const money = new Intl.NumberFormat("en-PK", {
  maximumFractionDigits: 2,
});

const price = (n) =>
  n == null || n === "" || !Number.isFinite(Number(n))
    ? "—"
    : "Rs. " + money.format(Number(n));

const panel =
  "rounded-2xl border border-neutral-200 bg-white shadow-sm";

const outline =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-semibold transition hover:border-neutral-400 disabled:opacity-50";

// Dynamic columns according to business type
const getColumns = (canSellWholesale) =>
  canSellWholesale
    ? "lg:grid-cols-[minmax(0,2.7fr)_1fr_1fr_1fr_110px]"
    : "lg:grid-cols-[minmax(0,3fr)_1fr_1fr_110px]";

// Stock Validation
function stockOf(product) {
  const value = product.stock;

  return value != null &&
    value !== "" &&
    Number.isSafeInteger(Number(value)) &&
    Number(value) >= 0
    ? Number(value)
    : null;
}

// Product Searching and Filtering
function matches(product, search, filter) {
  const stock = stockOf(product);

  const text = [
    product.name,
    product.title,
    product.id,
    "#" + product.id,
  ]
    .join(" ")
    .toLowerCase();

  if (!text.includes(search.trim().toLowerCase())) {
    return false;
  }

  switch (filter) {
    case "available":
      return stock > 0;

    case "empty":
      return stock === 0;

    case "missing":
      return stock === null;

    case "wholesale":
      return product.isWholesaleAvailable === true;

    default:
      return true;
  }
}

// =========================
// WHOLESALE BUYER VALIDATION
// =========================

function getSupplierType(user) {
  if (user?.role !== "seller" || !user?.id) {
    return null;
  }

  // Wholesaler purchases from brands
  if (user.businessType === "wholesaler") {
    return "brand";
  }

  // Retailer purchases from wholesalers
  if (user.businessType === "retailer") {
    return "wholesaler";
  }

  // Brands cannot access wholesale purchasing
  return null;
}

// Additional frontend display validation
function getEligibleWholesaleProducts(
  data,
  buyerId,
  supplierType
) {
  if (!Array.isArray(data) || !supplierType) {
    return [];
  }

  return data.filter(
    (product) =>
      product.isWholesaleAvailable === true &&
      product.seller?.id != null &&
      String(product.seller.id) !== String(buyerId) &&
      product.seller?.sellerApplication?.businessType ===
        supplierType
  );
}

// =========================
// PRODUCT IMAGE
// =========================

function Photo({ src, alt }) {
  const [failed, setFailed] = useState(null);

  return src && src !== failed ? (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(src)}
      className="h-full w-full object-contain"
    />
  ) : (
    <ImageOff
      size={24}
      className="text-neutral-400"
      aria-label="Image unavailable"
    />
  );
}

// =========================
// PRODUCT INVENTORY ROW
// =========================

function ProductRow({
  product,
  visible,
  canSellWholesale,
}) {
  const [open, setOpen] = useState(false);
  const [visited, setVisited] = useState(false);

  const [selectedImageId, setSelectedImageId] =
    useState(null);

  const name =
    product.name || product.title || "Untitled product";

  const images = product.images || [];

  const activeImage =
    images.find((img) => img.id === selectedImageId) ||
    images[0];

  const stock = stockOf(product);

  const wholesale =
    canSellWholesale &&
    product.isWholesaleAvailable === true;

  const region = "product-panel-" + product.id;

  const mobileColumns = canSellWholesale
    ? "grid-cols-3"
    : "grid-cols-2";

  const spanAll = canSellWholesale
    ? "col-span-3"
    : "col-span-2";

  return (
    <article
      hidden={!visible}
      className="border-t border-neutral-200"
    >

      {/* Product Overview */}
      <div
        className={
          "grid items-center gap-4 px-4 py-6 sm:px-6 " +
          mobileColumns +
          " " +
          getColumns(canSellWholesale) +
          (open ? " bg-neutral-50" : "")
        }
      >

        {/* Product Image & Information */}
        <div
          className={
            spanAll +
            " flex min-w-0 items-start gap-4 lg:col-span-1"
          }
        >

          {/* Large Product Image */}
          <div className="w-28 shrink-0 sm:w-32">

            <div className="grid aspect-square w-full place-items-center overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 p-2">

              <Photo
                src={activeImage?.image}
                alt={name}
              />

            </div>

            {/* Image Thumbnails */}
            {images.length > 1 && (
              <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">

                {images.map((img, index) => (
                  <button
                    type="button"
                    key={img.id}
                    onClick={() =>
                      setSelectedImageId(img.id)
                    }
                    aria-label={
                      "View image " +
                      (index + 1) +
                      " of " +
                      name
                    }
                    aria-pressed={
                      activeImage?.id === img.id
                    }
                    className={
                      "grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg border bg-white p-0.5 " +
                      (
                        activeImage?.id === img.id
                          ? "border-black"
                          : "border-neutral-200 hover:border-neutral-400"
                      )
                    }
                  >

                    <Photo
                      src={img.image}
                      alt=""
                    />

                  </button>
                ))}

              </div>
            )}

          </div>

          {/* Product Information */}
          <div className="min-w-0 py-1">

            <h3 className="break-words text-base font-bold tracking-tight">
              {name}
            </h3>

            <p className="mt-1 text-xs text-neutral-500">
              Product #{product.id}
            </p>

            <p className="mt-2 text-xs text-neutral-500">
              {images.length}{" "}
              {images.length === 1 ? "image" : "images"}
            </p>

            {product.description && (
              <p className="mt-2 line-clamp-2 break-words text-xs leading-5 text-neutral-500">
                {product.description}
              </p>
            )}

          </div>

        </div>

        {/* Retail Price — All Sellers */}
        <div className="min-w-0 break-words text-sm font-semibold tabular-nums">

          <p className="mb-1 text-xs font-normal text-neutral-500 lg:hidden">
            Retail Price
          </p>

          {price(product.price)}

        </div>

        {/* Wholesale Price — Brand & Wholesaler Only */}
        {canSellWholesale && (
          <div className="min-w-0 break-words text-sm font-semibold tabular-nums">

            <p className="mb-1 text-xs font-normal text-neutral-500 lg:hidden">
              Wholesale
            </p>

            {wholesale ? (
              <>

                {price(product.wholesalePrice)}

                <p className="mt-1 text-xs font-normal text-neutral-500">
                  MOQ {product.minimumOrderQuantity ?? "—"}
                </p>

              </>
            ) : (
              <span className="text-xs font-normal text-neutral-500">
                Disabled
              </span>
            )}

          </div>
        )}

        {/* Stock Status */}
        <div>

          <p className="mb-1 text-xs text-neutral-500 lg:hidden">
            Stock
          </p>

          <span
            className={
              "inline-block rounded-lg px-2.5 py-1.5 text-xs font-semibold " +
              (
                stock === null
                  ? "bg-neutral-100 text-neutral-600"
                  : stock === 0
                  ? "bg-rose-50 text-rose-700"
                  : "bg-emerald-50 text-emerald-800"
              )
            }
          >
            {stock === null
              ? "Not set"
              : stock === 0
              ? "Sold out"
              : money.format(stock) + " in stock"}
          </span>

          {wholesale &&
            stock > 0 &&
            stock < Number(product.minimumOrderQuantity) && (
              <p className="mt-1 text-xs text-amber-800">
                Below MOQ
              </p>
            )}

        </div>

        {/* Manage Product Button */}
        <button
          type="button"
          aria-expanded={open}
          aria-controls={region}
          aria-label={
            (open ? "Close " : "Manage ") + name
          }
          onClick={() => {
            setVisited(true);
            setOpen((prev) => !prev);
          }}
          className={
            outline +
            " " +
            spanAll +
            " lg:col-span-1"
          }
        >

          {open ? "Close" : "Manage"}

          <ChevronDown
            size={15}
            className={open ? "rotate-180" : ""}
          />

        </button>

      </div>

      {/* =========================
          PRODUCT MANAGEMENT PANEL
      ========================== */}

      <div id={region} hidden={!open}>

        {visited && (
          <div className="grid gap-6 bg-neutral-50 px-4 pb-6 sm:px-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">

            {/* Product Management Actions */}
            <div className="min-w-0 space-y-4 rounded-xl border border-neutral-200 bg-white p-4">

              {product.description && (
                <p className="whitespace-pre-line break-words text-sm leading-6 text-neutral-600">
                  {product.description}
                </p>
              )}

              <UpdateProductForm product={product} />

              <ProductBuyersList productId={product.id} />

              <div className="border-t border-neutral-200 pt-4">

                <DeleteProductButton
                  productId={product.id}
                />

              </div>

            </div>

            {/* Full Product Image Gallery */}
            <div className="min-w-0 rounded-xl border border-neutral-200 bg-white p-4">

              <h4 className="mb-4 text-sm font-bold">
                Product Images ({images.length})
              </h4>

              <div className="grid grid-cols-2 gap-3">

                {images.map((img, index) => (
                  <div
                    key={img.id}
                    className="group relative grid aspect-square place-items-center rounded-xl border border-neutral-200 bg-white p-2"
                  >

                    <Photo
                      src={img.image}
                      alt={
                        img.altText ||
                        name + " " + (index + 1)
                      }
                    />

                    <DeleteImageButton
                      imageId={img.id}
                    />

                  </div>
                ))}

              </div>

              {/* Upload Image Component */}
              <AddProductImage
                productId={product.id}
              />

            </div>

          </div>
        )}

      </div>

    </article>
  );
}

// =========================
// WHOLESALE MARKET
// =========================

function WholesaleMarket({
  buyerId,
  supplierType,
}) {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] =
    useState("all");

  // Fetch genuine wholesale products from backend
  const {
    currentData: data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetWholesaleProductsQuery(
    { buyerId, supplierType },
    {
      refetchOnMountOrArgChange: true,
    }
  );

  // Additional frontend supplier validation
  const products = getEligibleWholesaleProducts(
    data,
    buyerId,
    supplierType
  );

  // Get Product Category
  const getCategory = (product) =>
    PRODUCT_CATEGORIES.find(
      (category) => category.value === product.category
    ) ||
    PRODUCT_CATEGORIES.find(
      (category) => category.value === "other"
    );

  // Search and Category Filtering
  const results = products.filter((product) => {
    const application = product.seller?.sellerApplication;
    const category = getCategory(product);

    const text = [
      product.name,
      product.description,
      application?.storeName,
      category?.label,
    ]
      .join(" ")
      .toLowerCase();

    return (
      text.includes(search.trim().toLowerCase()) &&
      (
        categoryFilter === "all" ||
        category?.value === categoryFilter
      )
    );
  });

  const supplierLabel =
    supplierType === "brand"
      ? "brands"
      : "wholesalers";

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("all");
  };

  // Navigate to wholesale product detail page
  const handleViewProduct = (productId) => {
    console.log("Opening wholesale product:", productId);

    navigate(`/wholesale-product/${productId}`);
  };

  return (
    <section
      aria-labelledby="wholesale-market-heading"
      aria-busy={isFetching}
      className={panel + " overflow-hidden"}
    >

      {/* =========================
          WHOLESALE MARKET HEADER
      ========================== */}

      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-200 p-5 sm:p-6">

        <div className="min-w-0">

          <h2
            id="wholesale-market-heading"
            className="text-xl font-bold tracking-tight sm:text-2xl"
          >
            Wholesale Market
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-neutral-500">
            Browse bulk products from approved {supplierLabel}.
          </p>

        </div>

        {/* Refresh Wholesale Market */}
        <button
          type="button"
          aria-label="Refresh wholesale products"
          className={outline}
          onClick={() => refetch()}
          disabled={isFetching}
        >

          <RefreshCw
            size={16}
            className={isFetching ? "animate-spin" : ""}
          />

          Refresh

        </button>

      </div>

      {/* =========================
          SEARCH & CATEGORY FILTER
      ========================== */}

      <div className="flex flex-col gap-3 border-b border-neutral-200 bg-neutral-50/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">

        {/* Wholesale Product Search */}
        <label className="relative block w-full sm:max-w-xs">

          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-3 text-neutral-400"
          />

          <input
            type="search"
            aria-label="Search wholesale products or suppliers"
            placeholder="Search product or supplier"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-xl border border-neutral-200 bg-white pl-9 pr-3 text-sm focus:border-black focus:outline-none"
          />

        </label>

        {/* Category Filtering */}
        <select
          aria-label="Filter wholesale product category"
          value={categoryFilter}
          onChange={(e) =>
            setCategoryFilter(e.target.value)
          }
          className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm sm:w-56"
        >

          <option value="all">
            All Categories
          </option>

          {PRODUCT_CATEGORIES.map((category) => (
            <option
              key={category.value}
              value={category.value}
            >
              {category.label}
            </option>
          ))}

        </select>

      </div>

      {/* =========================
          WHOLESALE LOADING STATE
      ========================== */}

      {isLoading || (isFetching && !data) ? (

        <div
          role="status"
          className="flex flex-col items-center gap-3 py-20"
        >

          <RefreshCw
            size={25}
            className="animate-spin text-neutral-500"
          />

          <p className="text-sm text-neutral-500">
            Loading wholesale products...
          </p>

        </div>

      ) : isError ? (

        /* Error State */
        <div
          role="alert"
          className="space-y-4 px-5 py-16 text-center"
        >

          <p className="font-semibold">
            Unable to load wholesale products.
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            className={outline}
          >
            Try Again
          </button>

        </div>

      ) : results.length === 0 ? (

        /* Empty State */
        <div className="space-y-4 px-5 py-16 text-center">

          <ShoppingBag
            className="mx-auto text-neutral-400"
            size={32}
          />

          <h3 className="font-bold">
            {products.length
              ? "No matching products"
              : "No wholesale products available"}
          </h3>

          <p className="text-sm text-neutral-500">
            {products.length
              ? "Try changing your search or category."
              : "New listings will appear when eligible suppliers enable wholesale."}
          </p>

          {products.length > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className={outline}
            >
              Clear Filters
            </button>
          )}

        </div>

      ) : (

        /* =========================
           WHOLESALE PRODUCTS GRID
        ========================== */

        <div className="p-4 sm:p-6">

          {/* Product Count */}
          <p
            aria-live="polite"
            className="mb-5 text-sm font-medium text-neutral-500"
          >
            Showing {results.length} of{" "}
            {products.length} products
          </p>

          <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {results.map((product) => {

              const application =
                product.seller?.sellerApplication;

              const category = getCategory(product);

              const stock = stockOf(product);

              const moq = Number(
                product.minimumOrderQuantity
              );

              const validMoq =
                Number.isInteger(moq) && moq >= 2;

              const name =
                product.name || "Untitled product";

              return (

                <article
                  key={product.id}
                  className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-all duration-300 hover:border-neutral-300 hover:shadow-lg"
                >

                  {/* =========================
                      WHOLESALE PRODUCT IMAGE
                  ========================== */}

                  <div className="grid aspect-[4/3] w-full place-items-center overflow-hidden border-b border-neutral-100 bg-neutral-50 p-4">

                    <Photo
                      src={product.images?.[0]?.image}
                      alt={name}
                    />

                  </div>

                  {/* =========================
                      PRODUCT INFORMATION
                  ========================== */}

                  <div className="flex flex-1 flex-col p-5">

                    {/* Supplier Information */}
                    <div className="mb-4 flex min-w-0 items-center gap-3">

                      {/* Supplier Logo */}
                      <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50 p-1">

                        {application?.logo ? (

                          <Photo
                            src={application.logo}
                            alt=""
                          />

                        ) : (

                          <Store
                            size={18}
                            className="text-neutral-500"
                          />

                        )}

                      </div>

                      {/* Supplier Name & Business Type */}
                      <div className="min-w-0">

                        <p className="truncate text-sm font-semibold text-neutral-950">
                          {application?.storeName || "Supplier"}
                        </p>

                        <p className="text-xs capitalize text-neutral-500">
                          {application?.businessType}
                        </p>

                      </div>

                    </div>

                    {/* Product Category */}
                    <p className="mb-1 text-xs font-medium text-neutral-500">
                      {category?.label || "Other"}
                    </p>

                    {/* Product Name */}
                    <h3 className="h-[3rem] line-clamp-2 break-words text-lg font-bold leading-6 text-neutral-950">
                      {name}
                    </h3>

                    {/* Product Description */}
                    <p className="mt-2 h-[2.5rem] line-clamp-2 text-sm leading-5 text-neutral-500">
                      {product.description ||
                        "No description provided."}
                    </p>

                    {/* =========================
                        WHOLESALE UNIT PRICE
                    ========================== */}

                    <div className="mt-5 rounded-xl bg-neutral-950 p-4 text-white">

                      <p className="text-xs font-medium text-neutral-400">
                        Wholesale Price / Unit
                      </p>

                      <p className="mt-1 break-words text-2xl font-bold tabular-nums">
                        {price(product.wholesalePrice)}
                      </p>

                    </div>

                    {/* MOQ & Available Stock */}
                    <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3">

                      {/* Minimum Order Quantity */}
                      <div className="min-w-0">

                        <dt className="text-xs text-neutral-500">
                          MOQ
                        </dt>

                        <dd className="mt-1 break-words text-sm font-bold">
                          {validMoq
                            ? money.format(moq) + " units"
                            : "Not set"}
                        </dd>

                      </div>

                      {/* Available Stock */}
                      <div className="min-w-0">

                        <dt className="text-xs text-neutral-500">
                          Available Stock
                        </dt>

                        <dd className="mt-1 break-words text-sm font-bold">
                          {stock === null
                            ? "Not set"
                            : money.format(stock)}
                        </dd>

                      </div>

                    </dl>

                    {/* =========================
                        WHOLESALE AVAILABILITY
                    ========================== */}

                    <div className="mt-4 border-t border-neutral-100 pt-3">

                      {stock === 0 ||
                      (
                        stock !== null &&
                        validMoq &&
                        stock < moq
                      ) ? (

                        <p className="min-h-[2rem] text-xs font-medium text-amber-800">
                          {stock === 0
                            ? "Sold out"
                            : "Available stock is below MOQ"}
                        </p>

                      ) : stock === null || !validMoq ? (

                        <p className="min-h-[2rem] text-xs font-medium text-neutral-500">
                          Bulk availability not confirmed
                        </p>

                      ) : (

                        <p className="min-h-[2rem] text-xs font-semibold text-emerald-700">
                          Available for bulk orders
                        </p>

                      )}

                    </div>

                    {/* =========================
                        VIEW PRODUCT BUTTON
                    ========================== */}

                    <div className="mt-auto pt-4">

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewProduct(product.id);
                        }}
                        className="group/button flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl bg-neutral-950 px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:bg-neutral-800 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950"
                      >

                        <span>
                          View Product
                        </span>

                        <ArrowRight
                          size={18}
                          className="shrink-0 transition-transform duration-300 group-hover/button:translate-x-1"
                        />

                      </button>

                    </div>

                  </div>

                </article>

              );

            })}

          </div>

        </div>

      )}

    </section>
  );
}

// =========================
// SELLER DASHBOARD
// =========================

export default function SellerDashboard() {
  const {
    data: products = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetMyProductsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const { data: user } = useGetCurrentUserQuery(
    undefined,
    {
      refetchOnMountOrArgChange: true,
    }
  );

  // =========================
  // WHOLESALE SELLING VALIDATION
  // BRAND & WHOLESALER ONLY
  // =========================

  const canSellWholesale =
    user?.role === "seller" &&
    (
      user?.businessType === "brand" ||
      user?.businessType === "wholesaler"
    );

  // =========================
  // WHOLESALE BUYING VALIDATION
  // WHOLESALER & RETAILER ONLY
  // =========================

  const supplierType = getSupplierType(user);

  const canBuyWholesale = Boolean(supplierType);

  // Dashboard Navigation
  const [view, setView] = useState("Inventory");

  const activeView =
    view === "Wholesale Market" && !canBuyWholesale
      ? "Inventory"
      : view;

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [ordersVisited, setOrdersVisited] =
    useState(false);

  const [createVisited, setCreateVisited] =
    useState(false);

  // =========================
  // REAL INVENTORY STATISTICS
  // =========================

  const available = products.filter(
    (p) => stockOf(p) > 0
  ).length;

  const soldOut = products.filter(
    (p) => stockOf(p) === 0
  ).length;

  const missing =
    products.length - available - soldOut;

  const wholesale = canSellWholesale
    ? products.filter(
        (p) => p.isWholesaleAvailable === true
      ).length
    : 0;

  const units = products.reduce(
    (sum, p) => sum + (stockOf(p) ?? 0),
    0
  );

  // Prevent retailers from using wholesale selling filter
  const activeFilter =
    !canSellWholesale && filter === "wholesale"
      ? "all"
      : filter;

  const results = products.filter((p) =>
    matches(p, search, activeFilter)
  );

  const ids = new Set(results.map((p) => p.id));

  const ready = !isLoading && !error;

  const count = (n) =>
    ready ? money.format(n) : "—";

  // =========================
  // ROLE-BASED SUMMARY CARDS
  // =========================

  const cards = [
    ["Products", products.length, Package, "all"],

    canSellWholesale
      ? ["Wholesale", wholesale, Boxes, "wholesale"]
      : ["In Stock", available, Boxes, "available"],
  ];

  const openCreate = () => {
    setCreateVisited(true);
    setView("New product");
  };

  const clearFilters = () => {
    setSearch("");
    setFilter("all");
  };

  return (
    <div className="min-h-screen bg-[#f6f6f4] text-neutral-950 antialiased">

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-5 sm:px-6 lg:px-8">

        {/* Existing Welcome Banner */}
        <WelcomeBanner />

        <main className="mt-7 space-y-6">

          {/* =========================
              DASHBOARD HEADER
          ========================== */}

          <header className="flex flex-wrap items-end justify-between gap-4">

            <div>

              {user?.businessType && (
                <p className="mb-2 flex items-center gap-2 text-sm font-medium capitalize text-neutral-600">

                  <Store size={16} />

                  {user.businessType}

                </p>
              )}

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Seller Dashboard
              </h1>

            </div>

            <div className="flex gap-2">

              {/* Refresh Inventory */}
              <button
                type="button"
                aria-label="Refresh inventory"
                title="Refresh inventory"
                className={outline}
                disabled={isFetching}
                onClick={() => refetch()}
              >

                <RefreshCw
                  size={16}
                  className={
                    isFetching ? "animate-spin" : ""
                  }
                />

              </button>

              {/* Add New Product */}
              <button
                type="button"
                onClick={
                  activeView === "New product"
                    ? () => setView("Inventory")
                    : openCreate
                }
                className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
              >

                {activeView === "New product" ? (

                  <>

                    <X size={16} />

                    Close Form

                  </>

                ) : (

                  <>

                    <Plus size={17} />

                    Add Product

                  </>

                )}

              </button>

            </div>

          </header>

          {/* =========================
              INVENTORY OVERVIEW
          ========================== */}

          <section
            aria-label="Inventory overview"
            className="grid gap-4 md:grid-cols-2"
          >

            {/* Stock Overview */}
            <div className="rounded-2xl bg-neutral-950 p-6 text-white">

              <div className="flex items-center justify-between text-sm text-neutral-300">

                Stock Overview

                <Boxes size={20} />

              </div>

              <p className="mt-3 text-4xl font-semibold tracking-tight tabular-nums">

                {count(units)}{" "}

                <span className="text-sm font-normal tracking-normal text-neutral-400">
                  units on hand
                </span>

              </p>

              {/* Inventory Distribution */}
              <div
                aria-hidden="true"
                className="mt-5 flex h-1.5 overflow-hidden rounded-full bg-neutral-700"
              >

                {ready && products.length > 0 && (
                  <>

                    <div
                      className="bg-emerald-300"
                      style={{
                        width:
                          (available / products.length) *
                            100 +
                          "%",
                      }}
                    />

                    <div
                      className="bg-rose-300"
                      style={{
                        width:
                          (soldOut / products.length) *
                            100 +
                          "%",
                      }}
                    />

                  </>
                )}

              </div>

              {/* Inventory Distribution Labels */}
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-neutral-300">

                <span>

                  <span className="text-emerald-300">
                    ●
                  </span>{" "}

                  {count(available)} in stock

                </span>

                <span>

                  <span className="text-rose-300">
                    ●
                  </span>{" "}

                  {count(soldOut)} sold out

                </span>

                {ready && missing > 0 && (
                  <span>● {missing} unset</span>
                )}

              </div>

            </div>

            {/* Role-Based Summary Cards */}
            <div
              className={
                panel +
                " grid grid-cols-2 divide-x divide-neutral-200 py-6"
              }
            >

              {cards.map(([label, value, Icon, key]) => (
                <button
                  type="button"
                  key={key}
                  disabled={!ready}
                  onClick={() => {
                    setView("Inventory");
                    setFilter(key);
                    setSearch("");
                  }}
                  className="group flex flex-col items-start justify-between gap-3 px-5 text-left sm:px-7"
                >

                  <span className="flex items-center gap-2 text-sm text-neutral-600">

                    <Icon size={16} />

                    {label}

                  </span>

                  <span className="text-4xl font-semibold tracking-tight tabular-nums">
                    {count(value)}
                  </span>

                  <span className="text-xs font-medium text-neutral-500 group-hover:text-black group-hover:underline">
                    View Listings →
                  </span>

                </button>
              ))}

            </div>

          </section>

          {/* =========================
              DASHBOARD NAVIGATION
          ========================== */}

          <nav
            aria-label="Seller sections"
            className="flex gap-5 overflow-x-auto border-b border-neutral-200 sm:gap-8"
          >

            {[
              ["Inventory", Package],

              // Wholesalers and Retailers only
              ...(canBuyWholesale
                ? [["Wholesale Market", ShoppingBag]]
                : []),

              ["Orders", ClipboardList],

              ["New product", Plus],
            ].map(([label, Icon]) => (

              <button
                key={label}
                type="button"
                aria-current={
                  activeView === label
                    ? "page"
                    : undefined
                }
                onClick={() => {
                  if (label === "Orders") {
                    setOrdersVisited(true);
                  }

                  if (label === "New product") {
                    setCreateVisited(true);
                  }

                  setView(label);
                }}
                className={
                  "flex shrink-0 items-center gap-2 border-b-2 pb-3 text-sm font-semibold transition " +
                  (
                    activeView === label
                      ? "border-black text-black"
                      : "border-transparent text-neutral-500 hover:text-black"
                  )
                }
              >

                <Icon size={16} />

                {label}

              </button>

            ))}

          </nav>

          {/* =========================
              PRODUCT INVENTORY
          ========================== */}

          <section
            hidden={activeView !== "Inventory"}
            className={panel}
            aria-busy={isFetching}
          >

            <div className="flex flex-col gap-4 p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">

              <h2 className="text-xl font-bold tracking-tight">

                Product Inventory

                {ready && (
                  <span className="ml-2 text-sm font-normal text-neutral-500">
                    {results.length} of {products.length}
                  </span>
                )}

              </h2>

              {/* Search & Filters */}
              <div className="flex flex-col gap-2 sm:flex-row">

                <label className="relative flex-1">

                  <Search
                    size={16}
                    className="absolute left-3 top-3 text-neutral-400"
                  />

                  <input
                    type="search"
                    aria-label="Search products by name or ID"
                    placeholder="Search name or ID"
                    value={search}
                    onChange={(e) =>
                      setSearch(e.target.value)
                    }
                    className="h-10 w-full rounded-xl border border-neutral-200 pl-9 pr-3 text-sm focus:border-black lg:w-64"
                  />

                </label>

                {/* Inventory Filter */}
                <select
                  aria-label="Filter products"
                  value={activeFilter}
                  onChange={(e) =>
                    setFilter(e.target.value)
                  }
                  className="h-10 rounded-xl border border-neutral-200 bg-white px-3 text-sm"
                >

                  <option value="all">
                    All Products
                  </option>

                  <option value="available">
                    In Stock
                  </option>

                  <option value="empty">
                    Sold Out
                  </option>

                  <option value="missing">
                    Stock Not Set
                  </option>

                  {/* Brand and Wholesaler Only */}
                  {canSellWholesale && (
                    <option value="wholesale">
                      Wholesale Enabled
                    </option>
                  )}

                </select>

              </div>

            </div>

            {/* =========================
                INVENTORY STATES
            ========================== */}

            {isLoading ? (

              <div
                role="status"
                className="flex flex-col items-center justify-center gap-3 py-16"
              >

                <RefreshCw
                  size={24}
                  className="animate-spin text-neutral-500"
                />

                <p className="text-sm text-neutral-500">
                  Loading inventory...
                </p>

              </div>

            ) : error ? (

              <div
                role="alert"
                className="space-y-4 p-10 text-center"
              >

                <p>
                  Couldn't load your inventory.
                </p>

                <button
                  type="button"
                  className={outline}
                  onClick={() => refetch()}
                >
                  Try Again
                </button>

              </div>

            ) : (

              <>

                {results.length > 0 ? (

                  /* Dynamic Table Header */
                  <div
                    className={
                      "hidden items-center gap-4 border-t bg-neutral-50 px-6 py-3 text-xs font-semibold text-neutral-500 lg:grid " +
                      getColumns(canSellWholesale)
                    }
                  >

                    <span>Product</span>

                    <span>Retail Price</span>

                    {canSellWholesale && (
                      <span>Wholesale</span>
                    )}

                    <span>Stock</span>

                    <span />

                  </div>

                ) : (

                  /* Empty State */
                  <div className="space-y-4 border-t px-4 py-14 text-center">

                    <Package
                      className="mx-auto text-neutral-400"
                      size={30}
                    />

                    <p className="font-semibold">

                      {products.length
                        ? "No matching products"
                        : "Your inventory is empty"}

                    </p>

                    <button
                      type="button"
                      className={outline}
                      onClick={
                        products.length
                          ? clearFilters
                          : openCreate
                      }
                    >

                      {products.length
                        ? "Clear Filters"
                        : "Add Your First Product"}

                    </button>

                  </div>

                )}

                {/* Product Inventory Rows */}
                {products.map((p) => (

                  <ProductRow
                    key={p.id}
                    product={p}
                    visible={ids.has(p.id)}
                    canSellWholesale={canSellWholesale}
                  />

                ))}

              </>

            )}

          </section>

          {/* =========================
              WHOLESALE PURCHASING TAB
          ========================== */}

          {canBuyWholesale &&
            activeView === "Wholesale Market" && (

              <WholesaleMarket
                key={String(user.id) + ":" + supplierType}
                buyerId={user.id}
                supplierType={supplierType}
              />

            )}

          {/* =========================
              CREATE PRODUCT TAB
          ========================== */}

          <section
            hidden={activeView !== "New product"}
            className={panel + " p-5 sm:p-8"}
          >

            <h2 className="mb-6 text-xl font-bold tracking-tight">
              Add New Product
            </h2>

            {createVisited && <CreateProductForm />}

          </section>

          {/* =========================
              ORDER MANAGEMENT TAB
          ========================== */}

          <section
            hidden={activeView !== "Orders"}
            className={
              panel +
              " min-w-0 overflow-x-auto p-5 sm:p-8"
            }
          >

            <h2 className="mb-6 text-xl font-bold tracking-tight">
              Manage Orders
            </h2>

            {ordersVisited && <OrderListForAdmin />}

          </section>

        </main>

      </div>

    </div>
  );
}
