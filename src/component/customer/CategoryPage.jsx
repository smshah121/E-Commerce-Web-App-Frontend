import React, { useEffect } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  ArrowUpRight,
  Headphones,
  Watch,
  Speaker,
  BatteryCharging,
  Smartphone,
  Keyboard,
  Package,
  ShoppingBag,
  ImageOff,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { useGetAllProductsQuery } from "../../feature/product/productApi";
import { PRODUCT_CATEGORIES } from "../../component/seller/ProductCategory";

const categoryIcons = {
  personal_audio: Headphones,
  smart_wearables: Watch,
  speakers: Speaker,
  power_and_charging: BatteryCharging,
  mobile_accessories: Smartphone,
  computer_accessories: Keyboard,
  other: Package,
};

// Only matching public marketplace products
const getCategoryProducts = (products, categoryName) =>
  products.filter(
    (product) =>
      product.category === categoryName &&
      ["brand", "retailer"].includes(
        product.seller?.sellerApplication?.businessType
      )
  );

// Format product price
const formatPrice = (price) => {
  const amount = Number(price);

  if (
    price == null ||
    price === "" ||
    !Number.isFinite(amount)
  ) {
    return "Price unavailable";
  }

  return `Rs. ${amount.toLocaleString("en-PK", {
    maximumFractionDigits: 2,
  })}`;
};

const CategoryPage = () => {
  const { categoryName } = useParams();

  const navigate = useNavigate();
  const location = useLocation();

  const { token } = useSelector((state) => state.auth);
  const isLoggedIn = Boolean(token);

  // Find selected category from URL
  const category = PRODUCT_CATEGORIES.find(
    ({ value }) => value === categoryName
  );

  const CategoryIcon =
    categoryIcons[category?.value] || Package;

  // Fetch products
  const {
    data: products = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetAllProductsQuery(undefined, {
    skip: !category,
  });

  // Filter selected category
  const categoryProducts = getCategoryProducts(
    Array.isArray(products) ? products : [],
    category?.value
  );

  // Scroll to top on category change
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }, [categoryName]);

  const handleBack = () => {
    if (location.key === "default") {
      navigate("/");
    } else {
      navigate(-1);
    }
  };

  const showLoading =
    isLoading ||
    (isFetching && categoryProducts.length === 0);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-950">

      {/* CATEGORY HERO */}
      <section className="relative overflow-hidden bg-neutral-950 text-white">

        {/* Background Glow */}
        <div className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full bg-white/[0.07] blur-[100px]" />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">

          {/* Back Button */}
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          {/* Category Information */}
          <div className="mt-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">

            <div className="flex min-w-0 items-center gap-4 sm:gap-6">

              {/* Category Icon */}
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 sm:h-24 sm:w-24">
                <CategoryIcon className="h-8 w-8 sm:h-12 sm:w-12" />
              </div>

              {/* Category Title */}
              <div className="min-w-0">

                <h1 className="break-words text-3xl font-black tracking-tight sm:text-5xl">
                  {category?.label || "Category not found"}
                </h1>

                <p className="mt-2 text-sm text-neutral-300">
                  {category
                    ? "Explore products from trusted brands and retailers."
                    : "Choose a valid category to continue shopping."}
                </p>

              </div>

            </div>

            {/* Product Count */}
            {category && !showLoading && !isError && (
              <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/5 px-5 py-3">

                <ShoppingBag className="h-5 w-5" />

                <div>
                  <p className="text-lg font-bold">
                    {categoryProducts.length}
                  </p>

                  <p className="text-xs text-neutral-300">
                    Products
                  </p>
                </div>

              </div>
            )}

          </div>
        </div>
      </section>

      {/* CATEGORY NAVIGATION */}
      <nav
        aria-label="Product categories"
        className="border-b border-neutral-200 bg-white"
      >

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <div className="flex gap-2 overflow-x-auto py-4">

            {PRODUCT_CATEGORIES.filter(
              ({ value }) =>
                value !== "other" ||
                categoryName === "other"
            ).map(({ value, label }) => {

              const Icon = categoryIcons[value] || Package;
              const active = value === categoryName;

              return (
                <Link
                  key={value}
                  to={`/category/${value}`}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? "border-neutral-950 bg-neutral-950 text-white"
                      : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 hover:text-black"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}

          </div>

        </div>

      </nav>

      {/* CATEGORY PRODUCTS */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">

        {!category ? (

          /* Invalid Category */
          <div className="rounded-2xl border border-neutral-200 bg-white p-10 text-center">

            <Package className="mx-auto mb-4 h-8 w-8 text-neutral-400" />

            <h2 className="text-xl font-bold">
              Category Not Found
            </h2>

            <p className="mt-2 text-sm text-neutral-500">
              Select a category above to view its products.
            </p>

            <Link
              to="/"
              className="mt-5 inline-flex rounded-xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white"
            >
              Go to Marketplace
            </Link>

          </div>

        ) : showLoading ? (

          /* Loading State */
          <div
            role="status"
            className="flex flex-col items-center justify-center py-24"
          >

            <Loader2 className="h-9 w-9 animate-spin text-neutral-950" />

            <p className="mt-4 text-sm text-neutral-500">
              Loading products...
            </p>

          </div>

        ) : isError ? (

          /* Error State */
          <div
            role="alert"
            className="rounded-2xl border border-neutral-200 bg-white p-10 text-center"
          >

            <AlertCircle className="mx-auto mb-4 h-8 w-8 text-neutral-400" />

            <h2 className="text-xl font-bold">
              Unable to Load Products
            </h2>

            <p className="mt-2 text-sm text-neutral-500">
              Please try again.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-5 rounded-xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white"
            >
              Try Again
            </button>

          </div>

        ) : categoryProducts.length === 0 ? (

          /* Empty State */
          <div className="rounded-2xl border border-neutral-200 bg-white p-10 text-center">

            <ShoppingBag className="mx-auto mb-4 h-8 w-8 text-neutral-400" />

            <h2 className="text-xl font-bold">
              No Products Available
            </h2>

            <p className="mt-2 text-sm text-neutral-500">
              There are no public products in this category yet.
            </p>

            <Link
              to="/"
              className="mt-5 inline-flex rounded-xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white"
            >
              Explore Marketplace
            </Link>

          </div>

        ) : (

          <>

            {/* Section Header */}
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3">

              <h2 className="text-2xl font-bold tracking-tight">
                {category.label} Collection
              </h2>

              <p className="text-sm font-medium text-neutral-500">
                {categoryProducts.length}{" "}
                {categoryProducts.length === 1
                  ? "product"
                  : "products"}
              </p>

            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

              {categoryProducts.map((product) => {

                const image = product.images?.[0]?.image;

                const storeName =
                  product.seller?.sellerApplication?.storeName ||
                  "PriceTag";

                return (
                  <Link
                    key={product.id}
                    to={
                      isLoggedIn
                        ? `/product/${product.id}`
                        : "/login"
                    }
                    className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-shadow duration-300 hover:border-neutral-400 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-neutral-950"
                  >

                    {/* Product Image */}
                    <div className="relative aspect-square overflow-hidden bg-neutral-100">

                      {/* Fallback Image */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-neutral-400">

                        <ImageOff className="h-7 w-7" />

                        <span className="text-xs">
                          No Image Available
                        </span>

                      </div>

                      {image && (
                        <img
                          key={image}
                          src={image}
                          alt={product.name}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display =
                              "none";
                          }}
                          className="absolute inset-0 h-full w-full bg-neutral-100 object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      )}

                    </div>

                    {/* Product Details */}
                    <div className="flex flex-1 flex-col p-5">

                      {/* Store Name */}
                      <p className="mb-2 truncate text-xs font-medium text-neutral-500">
                        {storeName}
                      </p>

                      {/* Product Name */}
                      <h3 className="line-clamp-1 text-lg font-bold">
                        {product.name}
                      </h3>

                      {/* Product Description */}
                      <p className="mb-5 mt-2 h-10 line-clamp-2 text-sm leading-5 text-neutral-500">
                        {product.description}
                      </p>

                      {/* Price and Action */}
                      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-neutral-100 pt-4">

                        <div>

                          <p className="text-xs text-neutral-500">
                            Retail Price
                          </p>

                          <p className="mt-1 text-lg font-black">
                            {formatPrice(product.price)}
                          </p>

                        </div>

                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 px-3 py-2.5 text-xs font-semibold text-white">

                          {isLoggedIn
                            ? "View Product"
                            : "Login to Shop"}

                          <ArrowUpRight className="h-3.5 w-3.5" />

                        </span>

                      </div>

                    </div>

                  </Link>
                );
              })}

            </div>

          </>
        )}

      </main>

    </div>
  );
};

export default CategoryPage;