import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import { useGetAllProductsQuery } from "../../feature/product/productApi";
import Navbar from "./Navbar";
import { FaSearch } from "react-icons/fa";

import {
  FiHeadphones,
  FiWatch,
  FiSpeaker,
  FiBatteryCharging,
  FiSmartphone,
  FiMonitor,
} from "react-icons/fi";

import { PRODUCT_CATEGORIES } from "../../component/seller/ProductCategory";

import {
  Truck,
  ShieldCheck,
  Star,
  ArrowRight,
  ArrowUpRight,
  Check,
  Tag,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
} from "lucide-react";

import ProductScene3D from "./ProductScene3D";

// Category Icons
const categoryIcons = {
  personal_audio: FiHeadphones,
  smart_wearables: FiWatch,
  speakers: FiSpeaker,
  power_and_charging: FiBatteryCharging,
  mobile_accessories: FiSmartphone,
  computer_accessories: FiMonitor,
};

// Only six featured categories
const featuredCategories = PRODUCT_CATEGORIES.filter(
  (category) => categoryIcons[category.value]
);

const HomePage = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: products = [], isLoading } =
    useGetAllProductsQuery();

  const { token } = useSelector((state) => state.auth);

  const isLoggedIn = Boolean(token);
  const navigate = useNavigate();

  const handleActionClick = () => {
    navigate("/login");
  };

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-PK", {
      maximumFractionDigits: 0,
    });
  };

  const handleScrollToSection = (sectionId) => {
    const section = document.getElementById(sectionId);

    if (section) {
      const navbarHeight =
        document.querySelector("nav")?.offsetHeight || 0;

      const offsetTop =
        section.getBoundingClientRect().top +
        window.scrollY -
        navbarHeight;

      window.scrollTo({
        top: offsetTop,
        behavior: "smooth",
      });
    }
  };

  // Only brands and retailers appear in public marketplace
  const filteredProducts = products.filter(
    (product) =>
      ["brand", "retailer"].includes(
        product.seller?.sellerApplication?.businessType
      ) &&
      product.name.toLowerCase().includes(
        searchTerm.toLowerCase()
      )
  );

  // Animation System Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.1,
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: {
      opacity: 0,
      y: 30,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 80,
        damping: 15,
      },
    },
  };

  // Get Unique Stores
  const uniqueStores = [
    ...new Map(
      filteredProducts
        .filter(
          (product) =>
            product.seller?.sellerApplication?.storeName
        )
        .map((product) => [
          product.seller.id,
          {
            id: product.seller.id,

            storeName:
              product.seller.sellerApplication.storeName,

            storeDescription:
              product.seller.sellerApplication.storeDescription,

            logo:
              product.seller.sellerApplication.logo,

            coverImage:
              product.seller.sellerApplication.coverImage,

            businessType:
              product.seller.sellerApplication.businessType,
          },
        ])
    ).values(),
  ];

  const AnimatedSectionHeader = ({ title, subtitle }) => {
    const ref = React.useRef(null);

    const isInView = useInView(ref, {
      once: true,
      threshold: 0.1,
    });

    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 30 }}
        animate={
          isInView
            ? { opacity: 1, y: 0 }
            : { opacity: 0, y: 30 }
        }
        transition={{ duration: 0.6 }}
        className="mb-12 text-center"
      >
        <h2 className="mb-4 text-3xl font-black tracking-tight text-gray-900 md:text-5xl">
          {title}
        </h2>

        <div className="mx-auto mb-4 h-1.5 w-20 rounded-full bg-gray-600" />

        {subtitle && (
          <p className="mx-auto max-w-xl text-lg text-gray-500">
            {subtitle}
          </p>
        )}
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 selection:bg-blue-500 selection:text-white antialiased">

      {/* Navbar */}
      <Navbar
        onScrollToSection={handleScrollToSection}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      />

      {/* =========================
          HERO SECTION
      ========================== */}

      <section className="relative flex min-h-[90vh] items-center overflow-hidden bg-black pt-20 text-white">

        {/* Background */}
        <div className="pointer-events-none absolute inset-0">

          {/* Top Right Glow */}
          <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-600/20 blur-[140px]" />

          {/* Bottom Left Glow */}
          <div className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-purple-600/15 blur-[140px]" />

          {/* Center Glow */}
          <div className="absolute left-1/2 top-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.03] blur-[100px]" />

          {/* Subtle Grid */}
          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage: `
                linear-gradient(
                  rgba(255,255,255,0.5) 1px,
                  transparent 1px
                ),
                linear-gradient(
                  90deg,
                  rgba(255,255,255,0.5) 1px,
                  transparent 1px
                )
              `,
              backgroundSize: "60px 60px",
            }}
          />

          {/* Vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,black_85%)]" />

        </div>

        {/* Hero Content */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">

          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">

            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7 }}
              className="text-center lg:col-span-6 lg:text-left"
            >

              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-gray-300 backdrop-blur-md"
              >
                <span className="h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.9)]" />

                The Tech Accessories Marketplace
              </motion.div>

              {/* Heading */}
              <h1 className="text-4xl font-black leading-[0.95] tracking-tight sm:text-5xl md:text-6xl xl:text-7xl">
                Discover Your Next

                <br />

                <span className="bg-gradient-to-r from-white via-gray-300 to-gray-500 bg-clip-text text-transparent">
                  Unbeatable Deal.
                </span>
              </h1>

              {/* Description */}
              <p className="mx-auto mt-7 max-w-xl text-base leading-relaxed text-gray-400 sm:text-lg lg:mx-0">
                Welcome to{" "}

                <span className="font-semibold text-white">
                  PriceTag
                </span>

                . Discover quality tech accessories from trusted
                sellers, all in one marketplace. Shop your
                favorites, explore new products, and find your
                next great deal.
              </p>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row lg:justify-start">

                {/* Explore Products */}
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() =>
                    handleScrollToSection("featured-products")
                  }
                  className="rounded-xl bg-white px-8 py-4 font-semibold text-black shadow-[0_0_30px_rgba(255,255,255,0.12)] transition-all duration-300 hover:bg-gray-100 hover:shadow-[0_0_40px_rgba(255,255,255,0.2)]"
                >
                  Explore Products
                </motion.button>

                {/* Explore Stores */}
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() =>
                    handleScrollToSection("explore-stores")
                  }
                  className="rounded-xl border border-white/10 bg-white/[0.05] px-8 py-4 font-semibold text-white backdrop-blur-md transition-all duration-300 hover:border-white/20 hover:bg-white/[0.1]"
                >
                  Explore Stores
                </motion.button>

              </div>

              {/* Trust Indicators */}
              <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-gray-500 lg:justify-start">

                <div className="flex items-center gap-2">
                  <Check
                    className="h-4 w-4 shrink-0 text-white"
                    aria-hidden="true"
                  />

                  Trusted Sellers
                </div>

                <div className="flex items-center gap-2">
                  <Check
                    className="h-4 w-4 shrink-0 text-white"
                    aria-hidden="true"
                  />

                  Secure Payments
                </div>

                <div className="flex items-center gap-2">
                  <Check
                    className="h-4 w-4 shrink-0 text-white"
                    aria-hidden="true"
                  />

                  Quality Products
                </div>

              </div>
            </motion.div>

            {/* Right Product Showcase */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="mx-auto w-full max-w-xl lg:col-span-6"
            >
              <div className="relative">

                {/* Glow */}
                <div className="absolute -inset-6 rounded-full bg-gradient-to-r from-blue-600/20 via-purple-600/10 to-white/5 blur-[60px]" />

                {/* 3D Container */}
                <div className="relative rounded-3xl border border-white/10 bg-white/[0.04] p-2 shadow-[0_0_80px_rgba(255,255,255,0.06)] backdrop-blur-xl">

                  <div className="relative aspect-square cursor-grab overflow-hidden rounded-2xl bg-zinc-950 active:cursor-grabbing sm:aspect-[4/3] lg:aspect-square">

                    <ProductScene3D />

                  </div>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* =========================
          PRODUCT CATEGORIES
      ========================== */}

      <section
        id="explore-categories"
        aria-labelledby="categories-heading"
        className="w-full border-b border-gray-100 bg-white py-16 sm:py-24"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* Category Section Header */}
          <div className="mx-auto mb-9 max-w-2xl text-center sm:mb-12">

            <h2
              id="categories-heading"
              className="text-3xl font-black tracking-tight text-gray-950 sm:text-4xl md:text-5xl"
            >
              Shop by Category
            </h2>

            <div className="mx-auto mt-4 h-1 w-14 rounded-full bg-gray-900" />

            <p className="mt-4 text-sm leading-relaxed text-gray-500 sm:text-base">
              Find the right accessories for your everyday tech.
            </p>

          </div>

          {/* Responsive Category Grid */}
          <div className="grid w-full auto-rows-fr grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:gap-6">

            {featuredCategories.map((category) => {

              const Icon = categoryIcons[category.value];

              return (
                <Link
                  key={category.value}
                  to={`/category/${category.value}`}
                  className="group relative flex h-full min-w-0 flex-col items-center justify-center rounded-2xl border border-gray-200 bg-gray-50/70 px-3 py-6 text-center shadow-sm transition-all duration-200 hover:border-gray-900 hover:bg-white hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 sm:px-6 sm:py-9 motion-safe:hover:-translate-y-1"
                >

                  {/* Navigation Icon */}
                  <ArrowUpRight
                    aria-hidden="true"
                    className="absolute right-3 top-3 h-4 w-4 text-gray-400 transition-colors group-hover:text-gray-950 sm:right-4 sm:top-4"
                  />

                  {/* Category Icon */}
                  <span className="mb-4 flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-900 transition-colors group-hover:border-gray-900 group-hover:bg-gray-900 group-hover:text-white sm:h-20 sm:w-20 sm:rounded-2xl">

                    <Icon
                      aria-hidden="true"
                      className="h-7 w-7 sm:h-9 sm:w-9"
                    />

                  </span>

                  {/* Category Name */}
                  <h3 className="flex min-h-[2.75rem] w-full items-center justify-center break-words text-sm font-bold leading-tight tracking-tight text-gray-950 sm:min-h-[3rem] sm:text-lg">
                    {category.label}
                  </h3>

                </Link>
              );
            })}

          </div>
        </div>
      </section>

      {/* =========================
          FEATURED PRODUCTS
      ========================== */}

      <section
        id="featured-products"
        className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8"
      >
        <AnimatedSectionHeader
          title="Featured Collection"
          subtitle="Explore premium accessories designed for your everyday tech."
        />

        {/* Loading State */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center space-y-4 py-24">

            <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

            <p className="font-medium text-gray-500">
              Querying catalog inventory...
            </p>

          </div>
        ) : (
          <>
            {filteredProducts.length === 0 ? (

              /* Empty State */
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mx-auto max-w-md rounded-2xl border border-gray-100 bg-white py-20 text-center shadow-sm"
              >

                <span className="mb-3 flex justify-center text-4xl">
                  <FaSearch />
                </span>

                <h3 className="text-xl font-bold text-gray-900">
                  No Match Found
                </h3>

                <p className="mt-1 px-4 text-gray-500">
                  We couldn't track items matching "{searchTerm}".
                  Try checking your spelling context.
                </p>

              </motion.div>
            ) : (

              /* Product Grid */
              <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              >
                {filteredProducts.map((product) => {

                  const image =
                    product.images?.[0]?.image || null;

                  return (
                    <motion.div
                      key={product.id}
                      variants={cardVariants}
                      onClick={handleActionClick}
                      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:border-slate-300 hover:shadow-2xl"
                    >

                      {/* Product Image */}
                      <div className="relative aspect-square w-full overflow-hidden bg-slate-50">

                        {image ? (
                          <img
                            src={image}
                            alt={product.name}
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                            loading="lazy"
                            onError={(e) => {
                              e.target.src =
                                "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDMwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjMwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiNGM0Y0RjYiLz48L3N2Zz4=";
                            }}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">

                            <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              No Image Available
                            </span>

                          </div>
                        )}

                        {/* Image Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                        {/* Hover Action */}
                        <div className="absolute inset-x-0 bottom-0 translate-y-4 p-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">

                          <div className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/95 py-3 text-center text-sm font-bold text-slate-900 shadow-lg backdrop-blur-sm">

                            {isLoggedIn
                              ? "View Specifications"
                              : "Login to Checkout"}

                            {!isLoggedIn && (
                              <ArrowUpRight
                                className="h-4 w-4 shrink-0"
                                aria-hidden="true"
                              />
                            )}

                          </div>
                        </div>
                      </div>

                      {/* Product Information */}
                      <div className="flex flex-1 flex-col p-5">

                        {/* Store Name */}
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                          {product.seller?.sellerApplication
                            ?.storeName || "PriceTag"}
                        </p>

                        {/* Product Name */}
                        <h3 className="line-clamp-1 text-lg font-bold leading-snug text-slate-900 transition-colors duration-200 group-hover:text-slate-600">
                          {product.name}
                        </h3>

                        {/* Product Description */}
                        {product.description && (
                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">
                            {product.description}
                          </p>
                        )}

                        {/* Bottom Product Details */}
                        <div className="mt-auto flex items-center justify-between gap-3 pt-5">

                          {/* Price */}
                          <div>
                            <p className="mb-1 text-xs font-medium text-slate-400">
                              Price
                            </p>

                            <span className="text-xl font-black text-slate-900">
                              Rs. {formatPrice(product.price)}
                            </span>
                          </div>

                          {/* Buy Button */}
                          <span className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition-colors duration-300 group-hover:bg-black">
                            Buy Now
                          </span>

                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </>
        )}
      </section>

      {/* =========================
          EXPLORE STORES
      ========================== */}

      <section
        id="explore-stores"
        className="bg-white py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="mb-14 text-center">

            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
              Marketplace Stores
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
              Explore Trusted Stores
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-gray-500 sm:text-lg">
              Discover products from trusted sellers and explore
              their collections in one place.
            </p>

          </div>

          {/* Store Grid */}
          <div className="grid grid-cols-1 items-stretch gap-7 sm:grid-cols-2 lg:grid-cols-3">

            {uniqueStores.map((store) => (
              <motion.div
                key={store.id}
                whileHover={{ y: -6 }}
                transition={{ duration: 0.25 }}
                className="group flex h-full min-h-[310px] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-300 hover:border-gray-300 hover:shadow-[0_20px_50px_rgba(0,0,0,0.08)]"
              >

                {/* Card Content */}
                <div className="flex flex-1 flex-col p-7">

                  {/* Store Logo & Trusted Seller */}
                  <div className="mb-6 flex items-center justify-between">

                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 transition-transform duration-300 group-hover:scale-105">

                      {store.logo ? (
                        <img
                          src={store.logo}
                          alt={`${store.storeName} logo`}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <span className="text-2xl font-bold text-gray-900">
                          {store.storeName
                            ?.charAt(0)
                            ?.toUpperCase() || "P"}
                        </span>
                      )}

                    </div>

                    <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                      Trusted Seller
                    </span>

                  </div>

                  {/* Store Name */}
                  <h3
                    title={store.storeName}
                    className="min-h-[30px] truncate text-xl font-bold tracking-tight text-gray-950"
                  >
                    {store.storeName || "PriceTag"}
                  </h3>

                  {/* Business Type */}
                  <p className="mt-1 text-xs font-medium capitalize text-gray-500">
                    {store.businessType}
                  </p>

                  {/* Store Description */}
                  <p className="mt-3 line-clamp-3 min-h-[66px] text-sm leading-[22px] text-gray-500">
                    {store.storeDescription ||
                      "Explore quality products from this trusted seller."}
                  </p>

                  {/* Spacer */}
                  <div className="flex-1" />

                  {/* Card Footer */}
                  <div className="mt-7 flex items-center justify-between border-t border-gray-100 pt-5">

                    <span className="text-xs font-medium text-gray-400">
                      Explore collection
                    </span>

                    <button
                      onClick={() =>
                        navigate(`/store/${store.id}`)
                      }
                      className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-xs font-semibold text-white transition-all duration-300 hover:bg-black group-hover:shadow-md"
                    >
                      Visit Store

                      <ArrowRight
                        className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </button>

                  </div>
                </div>

              </motion.div>
            ))}

          </div>

        </div>
      </section>

      {/* =========================
          WHY PRICETAG
      ========================== */}

      <section
        id="why-choose-myshop"
        className="bg-white py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mx-auto mb-14 max-w-2xl text-center"
          >
            <p className="mb-3 text-2xl font-semibold uppercase tracking-widest text-gray-500">
              Why PriceTag?
            </p>

            <p className="mt-4 text-gray-500">
              We make online shopping simple, secure, and
              reliable with quality products and customer-focused
              service.
            </p>

          </motion.div>

          {/* Feature Cards */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="grid grid-cols-1 gap-6 md:grid-cols-3"
          >
            {[
              {
                icon: Truck,
                title: "Fast & Free Shipping",
                description:
                  "Enjoy reliable delivery and free shipping on qualifying orders, so your purchases reach you quickly.",
              },
              {
                icon: ShieldCheck,
                title: "Secure Shopping",
                description:
                  "Your personal and payment information is protected with a secure and trusted checkout experience.",
              },
              {
                icon: Star,
                title: "Quality Products",
                description:
                  "Discover carefully selected products that meet our standards for quality, value, and reliability.",
              },
            ].map((feature) => {

              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.title}
                  variants={cardVariants}
                  whileHover={{
                    y: -6,
                    transition: { duration: 0.2 },
                  }}
                >
                  <div className="group h-full rounded-2xl border border-gray-200 bg-white p-7 transition-all duration-300 hover:border-gray-300 hover:shadow-xl">

                    {/* Feature Icon */}
                    <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-900 transition-all duration-300 group-hover:bg-gray-900 group-hover:text-white">

                      <Icon className="h-6 w-6" />

                    </div>

                    {/* Feature Title */}
                    <h3 className="text-xl font-bold text-gray-900">
                      {feature.title}
                    </h3>

                    {/* Feature Description */}
                    <p className="mt-3 text-sm leading-6 text-gray-500">
                      {feature.description}
                    </p>

                    {/* Learn More */}
                    <div className="mt-6 flex items-center text-sm font-medium text-gray-700 opacity-0 transition-all duration-300 group-hover:opacity-100">

                      Learn more

                      <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />

                    </div>

                  </div>
                </motion.div>
              );
            })}
          </motion.div>

        </div>
      </section>

      {/* =========================
          FOOTER
      ========================== */}

      <footer
        id="contact-us"
        className="border-t border-white/10 bg-black text-white"
      >
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

          {/* Main Footer */}
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">

            {/* Brand */}
            <div className="space-y-4">

              <Link
                to="/"
                className="group inline-flex items-center gap-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-black transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_0_25px_rgba(255,255,255,0.2)]">

                  <Tag className="h-5 w-5" />

                </div>

                <span className="text-xl font-bold text-white">
                  PriceTag
                </span>

              </Link>

              <p className="max-w-xs text-sm leading-relaxed text-gray-400">
                Your trusted destination for premium quality
                products at unbeatable prices.
              </p>

              {/* Social Icons */}
              <div className="flex items-center gap-2 pt-2">

                <a
                  href="#"
                  aria-label="Facebook"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10 hover:text-white"
                >
                  <Facebook className="h-4 w-4" />
                </a>

                <a
                  href="#"
                  aria-label="Twitter"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10 hover:text-white"
                >
                  <Twitter className="h-4 w-4" />
                </a>

                <a
                  href="#"
                  aria-label="Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10 hover:text-white"
                >
                  <Instagram className="h-4 w-4" />
                </a>

                <a
                  href="#"
                  aria-label="LinkedIn"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10 hover:text-white"
                >
                  <Linkedin className="h-4 w-4" />
                </a>

              </div>
            </div>

            {/* Quick Links */}
            <div>

              <h3 className="mb-4 text-sm font-semibold text-white">
                Quick Links
              </h3>

              <ul className="space-y-3 text-sm">

                <li>
                  <Link
                    to="/"
                    className="text-gray-400 transition-colors duration-200 hover:text-white"
                  >
                    Home
                  </Link>
                </li>

                <li>
                  <a
                    href="#featured-products"
                    className="text-gray-400 transition-colors duration-200 hover:text-white"
                  >
                    Products
                  </a>
                </li>

                <li>
                  <a
                    href="#about"
                    className="text-gray-400 transition-colors duration-200 hover:text-white"
                  >
                    About Us
                  </a>
                </li>

                <li>
                  <a
                    href="#contact-us"
                    className="text-gray-400 transition-colors duration-200 hover:text-white"
                  >
                    Contact
                  </a>
                </li>

              </ul>
            </div>

            {/* Customer Service */}
            <div>

              <h3 className="mb-4 text-sm font-semibold text-white">
                Customer Service
              </h3>

              <ul className="space-y-3 text-sm">

                <li>
                  <a
                    href="#"
                    className="text-gray-400 transition-colors duration-200 hover:text-white"
                  >
                    Help Center
                  </a>
                </li>

                <li>
                  <a
                    href="#"
                    className="text-gray-400 transition-colors duration-200 hover:text-white"
                  >
                    Return Policy
                  </a>
                </li>

                <li>
                  <a
                    href="#"
                    className="text-gray-400 transition-colors duration-200 hover:text-white"
                  >
                    Shipping Information
                  </a>
                </li>

                <li>
                  <a
                    href="#"
                    className="text-gray-400 transition-colors duration-200 hover:text-white"
                  >
                    Track Order
                  </a>
                </li>

              </ul>
            </div>

            {/* Account */}
            <div>

              <h3 className="mb-4 text-sm font-semibold text-white">
                Your Account
              </h3>

              <ul className="space-y-3 text-sm">

                <li>
                  <Link
                    to="/login"
                    className="text-gray-400 transition-colors duration-200 hover:text-white"
                  >
                    Sign In
                  </Link>
                </li>

                <li>
                  <Link
                    to="/signup"
                    className="text-gray-400 transition-colors duration-200 hover:text-white"
                  >
                    Create Account
                  </Link>
                </li>

                <li>
                  <a
                    href="#"
                    className="text-gray-400 transition-colors duration-200 hover:text-white"
                  >
                    Shopping Cart
                  </a>
                </li>

                <li>
                  <a
                    href="#"
                    className="text-gray-400 transition-colors duration-200 hover:text-white"
                  >
                    Order History
                  </a>
                </li>

              </ul>
            </div>

          </div>

          {/* Footer Divider */}
          <div className="my-8 h-px w-full bg-white/10" />

          {/* Bottom Footer */}
          <div className="flex flex-col gap-4 text-sm text-gray-500 md:flex-row md:items-center md:justify-between">

            <p>
              © {new Date().getFullYear()} PriceTag.
              All rights reserved.
            </p>

            <div className="flex gap-6">

              <a
                href="#"
                className="transition-colors duration-200 hover:text-white"
              >
                Privacy Policy
              </a>

              <a
                href="#"
                className="transition-colors duration-200 hover:text-white"
              >
                Terms of Service
              </a>

            </div>

          </div>
        </div>
      </footer>

    </div>
  );
};

export default HomePage;