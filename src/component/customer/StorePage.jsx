import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ShoppingBag, Store } from "lucide-react";
import { useGetAllProductsQuery } from "../../feature/product/productApi";
import { useSelector } from "react-redux";

const StorePage = () => {
  const { sellerId } = useParams();
  const navigate = useNavigate();
  const { token } = useSelector((state) => state.auth);
  const isLoggedIn = Boolean(token);

  const {
    data: products = [],
    isLoading,
    isError,
    refetch,
  } = useGetAllProductsQuery();

  // Public marketplace: only brands and retailers.
  const storeProducts = products.filter(
    (product) =>
      String(product.seller?.id) === String(sellerId) &&
      ["brand", "retailer"].includes(
        product.seller?.sellerApplication?.businessType
      )
  );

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
                    {isLoading ? "Loading store..." : storeName}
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

            {/* Product Count */}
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

            {!isLoading && !isError && (
              <p className="text-sm font-medium text-neutral-500">
                {storeProducts.length}{" "}
                {storeProducts.length === 1
                  ? "product"
                  : "products"}{" "}
                available
              </p>
            )}

          </div>

          {/* Loading State */}
          {isLoading ? (

            <div className="flex flex-col items-center justify-center py-24">

              <div className="h-10 w-10 animate-spin rounded-full border-4 border-neutral-200 border-t-neutral-900" />

              <p className="mt-4 text-sm font-medium text-neutral-500">
                Loading store products...
              </p>

            </div>

          ) : isError || storeProducts.length === 0 ? (

            /* Empty / Error State */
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
                {isError ? "Try Again" : "Continue Shopping"}
              </button>

            </div>

          ) : (

            /* Product Grid */
            <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

              {storeProducts.map((product) => {
                const image = product.images?.[0]?.image;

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
                      onClick={() => handleStoreClick(product.id)}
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
                            e.currentTarget.style.display = "none";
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

                    {/* Product Details */}
                    <div className="flex flex-1 flex-col p-5">

                      {/* Store Name */}
                      <p className="mb-2 truncate text-xs font-medium text-neutral-500">
                        {storeName}
                      </p>

                      {/* Product Name */}
                      <h3 className="line-clamp-1 text-lg font-bold leading-snug text-neutral-950">
                        {product.name}
                      </h3>

                      {/* Product Description */}
                      <p className="mt-2 mb-5 h-10 line-clamp-2 text-sm leading-5 text-neutral-500">
                        {product.description}
                      </p>

                      {/* Price & Buy Button */}
                      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-neutral-100 pt-4">

                        <div>

                          <p className="mb-1 text-xs font-medium text-neutral-500">
                            Retail Price
                          </p>

                          <span className="text-lg font-black text-neutral-950">
                            Rs. {formatPrice(product.price)}
                          </span>

                        </div>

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
          )}

        </div>
      </section>
    </div>
  );
};

export default StorePage;