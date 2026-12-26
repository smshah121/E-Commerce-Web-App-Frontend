import React, { useState } from "react";
import {
  Boxes,
  ChevronDown,
  ClipboardList,
  ImageOff,
  Package,
  Plus,
  RefreshCw,
  Search,
  Store,
  X,
} from "lucide-react";

import { useGetMyProductsQuery } from "../../feature/product/productApi";
import { useGetCurrentUserQuery } from "../../feature/user/userApi";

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

const columns =
  "grid items-center gap-3 lg:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_112px]";

function stockOf(product) {
  const value = product.stock;

  return value != null &&
    value !== "" &&
    Number.isSafeInteger(Number(value)) &&
    Number(value) >= 0
    ? Number(value)
    : null;
}

// Product search and filtering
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
      size={19}
      className="text-neutral-400"
      aria-label="Image unavailable"
    />
  );
}

// =========================
// PRODUCT INVENTORY ROW
// =========================

function ProductRow({ product, visible }) {
  const [open, setOpen] = useState(false);
  const [visited, setVisited] = useState(false);

  const name =
    product.name || product.title || "Untitled product";

  const images = product.images || [];

  const stock = stockOf(product);

  const wholesale =
    product.isWholesaleAvailable === true;

  const region = "product-panel-" + product.id;

  return (
    <article
      hidden={!visible}
      className="border-t border-neutral-100"
    >
      {/* Product Overview */}
      <div
        className={
          columns +
          " grid-cols-3 px-4 py-5 sm:px-6 " +
          (open ? "bg-neutral-50" : "")
        }
      >
        {/* Product Identity */}
        <div className="col-span-3 flex min-w-0 items-center gap-3 lg:col-span-1">

          <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-neutral-200 bg-white p-1">

            <Photo
              src={images[0]?.image}
              alt=""
            />

          </div>

          <div className="min-w-0">

            <h3 className="break-words text-sm font-semibold">
              {name}
            </h3>

            <p className="mt-1 text-xs text-neutral-500">
              #{product.id} · {images.length}{" "}
              {images.length === 1 ? "image" : "images"}
            </p>

          </div>

        </div>

        {/* Retail Price */}
        <div className="min-w-0 break-words text-sm font-semibold tabular-nums">

          <p className="mb-1 text-xs font-normal text-neutral-500 lg:hidden">
            Retail
          </p>

          {price(product.price)}

        </div>

        {/* Wholesale Price */}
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
              Off
            </span>
          )}

        </div>

        {/* Stock Status */}
        <div>

          <p className="mb-1 text-xs text-neutral-500 lg:hidden">
            Stock
          </p>

          <span
            className={
              "inline-block rounded-lg px-2 py-1 text-xs font-semibold " +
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

          {/* Wholesale Stock Warning */}
          {wholesale &&
            stock > 0 &&
            stock < Number(product.minimumOrderQuantity) && (

              <p className="mt-1 text-xs text-amber-800">
                Below MOQ
              </p>

            )}

        </div>

        {/* Manage Product */}
        <button
          type="button"
          aria-expanded={open}
          aria-controls={region}
          aria-label={(open ? "Close " : "Manage ") + name}
          onClick={() => {
            setVisited(true);
            setOpen(!open);
          }}
          className={outline + " col-span-3 lg:col-span-1"}
        >

          {open ? "Close" : "Manage"}

          <ChevronDown
            size={15}
            className={open ? "rotate-180" : ""}
          />

        </button>

      </div>

      {/* =========================
          EXPANDABLE MANAGEMENT PANEL
      ========================== */}

      <div id={region} hidden={!open}>

        {visited && (
          <div className="grid gap-6 bg-neutral-50 px-4 pb-6 sm:px-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">

            {/* Product Management */}
            <div className="min-w-0 space-y-4">

              {product.description && (
                <p className="whitespace-pre-line break-words text-sm leading-6 text-neutral-600">
                  {product.description}
                </p>
              )}

              {/* Update Product */}
              <UpdateProductForm product={product} />

              {/* Product Buyers */}
              <ProductBuyersList productId={product.id} />

              {/* Delete Product */}
              <div className="border-t border-neutral-200 pt-4">

                <DeleteProductButton productId={product.id} />

              </div>

            </div>

            {/* Product Media */}
            <div className="min-w-0">

              <h4 className="mb-3 text-sm font-semibold">
                Product images ({images.length})
              </h4>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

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

                    <DeleteImageButton imageId={img.id} />

                  </div>
                ))}

              </div>

              {/* Upload Product Images */}
              <AddProductImage productId={product.id} />

            </div>

          </div>
        )}

      </div>

    </article>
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

  const [view, setView] = useState("Inventory");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [ordersVisited, setOrdersVisited] =
    useState(false);

  const [createVisited, setCreateVisited] =
    useState(false);

  // =========================
  // INVENTORY STATISTICS
  // =========================

  const available = products.filter(
    (p) => stockOf(p) > 0
  ).length;

  const soldOut = products.filter(
    (p) => stockOf(p) === 0
  ).length;

  const missing =
    products.length - available - soldOut;

  const wholesale = products.filter(
    (p) => p.isWholesaleAvailable === true
  ).length;

  const units = products.reduce(
    (sum, p) => sum + (stockOf(p) ?? 0),
    0
  );

  const results = products.filter((p) =>
    matches(p, search, filter)
  );

  const ids = new Set(results.map((p) => p.id));

  const ready = !isLoading && !error;

  const count = (n) =>
    ready ? money.format(n) : "—";

  // Open Create Product Form
  const openCreate = () => {
    setCreateVisited(true);
    setView("New product");
  };

  // Clear search and filters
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

              {/* Seller Business Type */}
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

              {/* Refresh Button */}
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
                  className={isFetching ? "animate-spin" : ""}
                />

              </button>

              {/* Add Product Button */}
              <button
                type="button"
                onClick={
                  view === "New product"
                    ? () => setView("Inventory")
                    : openCreate
                }
                className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
              >

                {view === "New product" ? (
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

              {/* Stock Distribution Bar */}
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
                          (available / products.length) * 100 +
                          "%",
                      }}
                    />

                    <div
                      className="bg-rose-300"
                      style={{
                        width:
                          (soldOut / products.length) * 100 +
                          "%",
                      }}
                    />
                  </>
                )}

              </div>

              {/* Stock Distribution Labels */}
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

            {/* Product and Wholesale Statistics */}
            <div
              className={
                panel +
                " grid grid-cols-2 divide-x divide-neutral-200 py-6"
              }
            >

              {[
                ["Products", products.length, Package, "all"],
                ["Wholesale", wholesale, Boxes, "wholesale"],
              ].map(([label, value, Icon, key]) => (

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
                    View listings →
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
              ["Orders", ClipboardList],
              ["New product", Plus],
            ].map(([label, Icon]) => (

              <button
                key={label}
                type="button"
                aria-current={
                  view === label ? "page" : undefined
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
                    view === label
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
              PRODUCT INVENTORY TAB
          ========================== */}

          <section
            hidden={view !== "Inventory"}
            className={panel}
            aria-busy={isFetching}
          >

            {/* Inventory Header */}
            <div className="flex flex-col gap-4 p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">

              <h2 className="text-xl font-bold tracking-tight">

                Product Inventory

                {ready && (
                  <span className="ml-2 text-sm font-normal text-neutral-500">
                    {results.length} of {products.length}
                  </span>
                )}

              </h2>

              {/* Search and Filters */}
              <div className="flex flex-col gap-2 sm:flex-row">

                {/* Search Products */}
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

                {/* Product Filter */}
                <select
                  aria-label="Filter products"
                  value={filter}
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

                  <option value="wholesale">
                    Wholesale Enabled
                  </option>

                </select>

              </div>

            </div>

            {/* =========================
                INVENTORY STATES
            ========================== */}

            {isLoading ? (

              /* Loading State */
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

              /* Error State */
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

                  /* Inventory Table Header */
                  <div
                    className={
                      columns +
                      " hidden border-t bg-neutral-50 px-6 py-3 text-xs font-semibold text-neutral-500 lg:grid"
                    }
                  >

                    <span>Product</span>

                    <span>Retail Price</span>

                    <span>Wholesale</span>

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
                  />

                ))}

              </>

            )}

          </section>

          {/* =========================
              CREATE PRODUCT TAB
          ========================== */}

          <section
            hidden={view !== "New product"}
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
            hidden={view !== "Orders"}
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