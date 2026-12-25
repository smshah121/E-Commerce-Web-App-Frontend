import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  useGetCurrentUserQuery,
  useUpdateUserMutation,
} from "../../feature/user/userApi";
import { toast } from "react-toastify";

const MyProfile = () => {
  const navigate = useNavigate();

  const {
    data: user,
    isLoading,
    error,
    refetch,
  } = useGetCurrentUserQuery(undefined, {
    refetchOnReconnect: true,
    refetchOnMountOrArgChange: true,
  });

  const [updateUser] = useUpdateUserMutation();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Seller Information
  const isSeller = user?.role === "seller";

  const sellerApplication = user?.sellerApplication;

  const businessType = sellerApplication?.businessType;

  const getDashboardPath = () => {
    if (user?.role === "admin") return "/admin-dashboard";
    if (user?.role === "seller") return "/seller-dashboard";
    if (user?.role === "customer") return "/customer-dashboard";

    return "/";
  };

  const getRoleColor = (role) => {
    switch (role?.toLowerCase()) {
      case "admin":
        return "bg-purple-100 text-purple-800";

      case "customer":
        return "bg-blue-100 text-blue-800";

      case "seller":
        return "bg-black text-white";

      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getRoleIcon = (role) => {
    switch (role?.toLowerCase()) {
      case "admin":
        return "👑";

      case "customer":
        return "🛍️";

      case "seller":
        return "🏪";

      default:
        return "👤";
    }
  };

  // Business Type Badge
  const getBusinessTypeColor = (type) => {
    switch (type) {
      case "brand":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";

      case "wholesaler":
        return "bg-amber-50 text-amber-700 border-amber-200";

      case "retailer":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";

      default:
        return "bg-neutral-100 text-neutral-600 border-neutral-200";
    }
  };

  const getBusinessTypeLabel = (type) => {
    switch (type) {
      case "brand":
        return "Brand";

      case "wholesaler":
        return "Wholesaler";

      case "retailer":
        return "Retailer";

      default:
        return "Not Available";
    }
  };

  const getBusinessDescription = (type) => {
    switch (type) {
      case "brand":
        return "Sell products directly to customers and supply wholesalers in bulk.";

      case "wholesaler":
        return "Purchase products from brands and supply retailers in bulk.";

      case "retailer":
        return "Purchase products from wholesalers and sell directly to customers.";

      default:
        return "Business type information is currently unavailable.";
    }
  };

  // Change Password
  const handleChangePassword = async () => {
    if (!password) {
      toast.warning("Please enter a new password");
      return;
    }

    if (password !== confirmPassword) {
      toast.warning("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      toast.warning(
        "Password must be at least 6 characters long"
      );
      return;
    }

    setIsUpdating(true);

    try {
      await updateUser({
        id: user.id,
        password,
      }).unwrap();

      toast.success("Password updated successfully");

      setPassword("");
      setConfirmPassword("");
      setShowPasswordForm(false);
    } catch (err) {
      toast.error("Failed to update password");
    } finally {
      setIsUpdating(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

          <div className="min-h-96 flex items-center justify-center">
            <div className="text-center">

              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-neutral-200 border-t-black mb-4" />

              <h2 className="text-xl font-semibold text-neutral-900 mb-2">
                Loading Profile
              </h2>

              <p className="text-sm text-neutral-500">
                Please wait while we fetch your information...
              </p>

            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error State
  if (error || !user) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

          <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-12 text-center">

            <div className="bg-neutral-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-5">
              <span className="text-3xl">⚠️</span>
            </div>

            <h3 className="text-2xl font-semibold text-neutral-900 mb-2">
              Error Loading Profile
            </h3>

            <p className="text-neutral-500 mb-6 text-sm">
              We couldn't load your profile information.
              Please try again.
            </p>

            <button
              onClick={() => refetch()}
              className="bg-black text-white px-6 py-3 rounded-xl
                hover:bg-neutral-800 transition-all duration-300"
            >
              Try Again
            </button>

          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 antialiased">

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* Back Button */}
        <div className="mb-8">
          <button
            onClick={() => navigate(getDashboardPath())}
            className="inline-flex items-center text-neutral-600
              hover:text-black font-medium transition-colors
              duration-200 text-sm tracking-wide"
          >
            <span className="mr-2">←</span>
            Back to Dashboard
          </button>
        </div>

        {/* Page Header */}
        <div className="mb-8">

          <div className="flex items-center space-x-3 mb-2">

            <div className="bg-black p-2.5 rounded-xl shadow-sm">
              <span className="text-white text-xl">👤</span>
            </div>

            <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">
              My Profile
            </h1>

          </div>

          <p className="text-neutral-500 font-light">
            Manage your account information and settings
          </p>

        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* =========================
              PROFILE INFORMATION
          ========================== */}

          <div className="lg:col-span-2 space-y-6">

            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/90 overflow-hidden">

              <div className="bg-neutral-100/70 px-6 py-4 border-b border-neutral-200">

                <h2 className="text-lg font-bold text-neutral-900 tracking-tight">
                  Profile Information
                </h2>

              </div>

              <div className="p-6">

                {/* Profile Avatar */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-5 mb-8">

                  <div className="bg-neutral-100 border border-neutral-200 w-24 h-24 shrink-0 rounded-full flex items-center justify-center shadow-inner">

                    <span className="text-4xl">
                      {getRoleIcon(user.role)}
                    </span>

                  </div>

                  <div>

                    <h3 className="text-2xl font-bold text-neutral-900 mb-3 tracking-tight">
                      {user.name}
                    </h3>

                    <div className="flex flex-wrap items-center gap-2">

                      {/* User Role */}
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${getRoleColor(
                          user.role
                        )}`}
                      >
                        {user.role}
                      </span>

                      {/* Business Type Badge */}
                      {isSeller && (
                        <span
                          className={`px-3 py-1 rounded-full border text-xs font-semibold uppercase tracking-wider ${getBusinessTypeColor(
                            businessType
                          )}`}
                        >
                          {getBusinessTypeLabel(businessType)}
                        </span>
                      )}

                      <span className="text-xs text-neutral-400 font-medium">
                        ID: #{user.id}
                      </span>

                    </div>
                  </div>
                </div>

                {/* Profile Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  {/* Full Name */}
                  <div className="bg-neutral-50/70 p-4 rounded-xl border border-neutral-200/60">

                    <label className="text-xs font-medium text-neutral-400 uppercase tracking-wider block mb-2">
                      Full Name
                    </label>

                    <p className="text-neutral-900 font-bold text-sm">
                      {user.name}
                    </p>

                  </div>

                  {/* Email Address */}
                  <div className="bg-neutral-50/70 p-4 rounded-xl border border-neutral-200/60">

                    <label className="text-xs font-medium text-neutral-400 uppercase tracking-wider block mb-2">
                      Email Address
                    </label>

                    <p className="text-neutral-900 font-bold text-sm break-all">
                      {user.email}
                    </p>

                  </div>

                  {/* Account Type */}
                  <div className="bg-neutral-50/70 p-4 rounded-xl border border-neutral-200/60">

                    <label className="text-xs font-medium text-neutral-400 uppercase tracking-wider block mb-2">
                      Account Type
                    </label>

                    <div className="flex items-center gap-2">

                      <span className="text-xl">
                        {getRoleIcon(user.role)}
                      </span>

                      <span className="text-neutral-900 font-bold text-sm capitalize">
                        {user.role}
                      </span>

                    </div>
                  </div>

                  {/* Business Type — Sellers Only */}
                  {isSeller && (
                    <div className="bg-neutral-50/70 p-4 rounded-xl border border-neutral-200/60">

                      <label className="text-xs font-medium text-neutral-400 uppercase tracking-wider block mb-2">
                        Business Type
                      </label>

                      <span
                        className={`inline-flex px-3 py-1 rounded-md border text-xs font-bold ${getBusinessTypeColor(
                          businessType
                        )}`}
                      >
                        {getBusinessTypeLabel(businessType)}
                      </span>

                    </div>
                  )}

                </div>
              </div>
            </div>

            {/* =========================
                SELLER BUSINESS INFORMATION
            ========================== */}

            {isSeller && (
              <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">

                <div className="bg-neutral-100/70 px-6 py-4 border-b border-neutral-200">

                  <h2 className="text-lg font-bold text-neutral-900 tracking-tight">
                    Business Information
                  </h2>

                </div>

                <div className="p-6 space-y-6">

                  {/* Store Identity */}
                  <div className="flex items-center gap-4">

                    <div className="h-16 w-16 shrink-0 rounded-xl border border-neutral-200 bg-neutral-50 overflow-hidden flex items-center justify-center">

                      {sellerApplication?.logo ? (
                        <img
                          src={sellerApplication.logo}
                          alt="Store logo"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <span className="text-2xl font-bold">
                          {sellerApplication?.storeName
                            ?.charAt(0)
                            ?.toUpperCase() || "S"}
                        </span>
                      )}

                    </div>

                    <div className="min-w-0">
                      <h3 className="text-lg font-bold text-neutral-900 break-words">
                        {sellerApplication?.storeName ||
                          "Store name unavailable"}
                      </h3>

                      <p className="mt-1 text-sm text-neutral-500">
                        {getBusinessTypeLabel(businessType)}
                      </p>
                    </div>

                  </div>

                  {/* Business Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">

                      <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                        Phone Number
                      </p>

                      <p className="mt-2 text-sm font-semibold text-neutral-900">
                        {sellerApplication?.phone || "Not available"}
                      </p>

                    </div>

                    <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">

                      <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                        Application Status
                      </p>

                      <p
                        className={`mt-2 text-sm font-bold capitalize ${
                          sellerApplication?.status === "approved"
                            ? "text-emerald-700"
                            : "text-neutral-700"
                        }`}
                      >
                        {sellerApplication?.status || "Not available"}
                      </p>

                    </div>

                    <div className="md:col-span-2 rounded-xl border border-neutral-200 bg-neutral-50 p-4">

                      <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                        Business Address
                      </p>

                      <p className="mt-2 text-sm font-semibold text-neutral-900">
                        {sellerApplication?.address ||
                          "Not available"}
                      </p>

                    </div>

                  </div>

                  {/* Business Capabilities */}
                  <div className="rounded-xl border border-neutral-200 bg-neutral-950 p-5 text-white">

                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                      Business Capabilities
                    </p>

                    <h3 className="mt-2 text-lg font-bold">
                      {getBusinessTypeLabel(businessType)}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                      {getBusinessDescription(businessType)}
                    </p>

                  </div>
                </div>
              </div>
            )}
          </div>

          {/* =========================
              SECURITY AND ACTIONS
          ========================== */}

          <div className="lg:col-span-1">
            <div className="space-y-6">

              {/* Security Card */}
              <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/90 overflow-hidden">

                <div className="bg-neutral-100/70 px-6 py-4 border-b border-neutral-200">

                  <h3 className="text-lg font-bold text-neutral-900 flex items-center tracking-tight">
                    <span className="mr-2">🔐</span>
                    Security
                  </h3>

                </div>

                <div className="p-6">

                  <h4 className="font-bold text-neutral-900 mb-1 text-sm tracking-tight">
                    Password
                  </h4>

                  <p className="text-xs text-neutral-500 font-light mb-5 leading-relaxed">
                    Keep your account secure with a strong password.
                  </p>

                  {!showPasswordForm ? (

                    <button
                      onClick={() => setShowPasswordForm(true)}
                      className="w-full bg-black text-white py-3 px-4 rounded-xl
                        hover:bg-neutral-800 transition-all duration-300
                        font-medium text-sm tracking-wide shadow-sm"
                    >
                      Change Password
                    </button>

                  ) : (

                    <div className="space-y-4">

                      {/* New Password */}
                      <div>

                        <label
                          htmlFor="newPassword"
                          className="block text-xs font-medium text-neutral-700 mb-1.5"
                        >
                          New Password
                        </label>

                        <input
                          id="newPassword"
                          type="password"
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) =>
                            setPassword(e.target.value)
                          }
                          placeholder="Enter new password"
                          className="w-full px-4 py-2.5 text-sm border border-neutral-300
                            rounded-xl focus:border-black focus:ring-1 focus:ring-black
                            outline-none transition-all duration-200"
                          disabled={isUpdating}
                        />

                      </div>

                      {/* Confirm Password */}
                      <div>

                        <label
                          htmlFor="confirmPassword"
                          className="block text-xs font-medium text-neutral-700 mb-1.5"
                        >
                          Confirm Password
                        </label>

                        <input
                          id="confirmPassword"
                          type="password"
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) =>
                            setConfirmPassword(e.target.value)
                          }
                          placeholder="Confirm new password"
                          className="w-full px-4 py-2.5 text-sm border border-neutral-300
                            rounded-xl focus:border-black focus:ring-1 focus:ring-black
                            outline-none transition-all duration-200"
                          disabled={isUpdating}
                        />

                      </div>

                      {/* Password Actions */}
                      <div className="flex gap-3 pt-1">

                        <button
                          onClick={handleChangePassword}
                          disabled={isUpdating}
                          className="flex-1 bg-black text-white py-2.5 px-4 rounded-xl
                            hover:bg-neutral-800 disabled:opacity-50
                            disabled:cursor-not-allowed transition-all
                            duration-300 font-medium text-xs"
                        >
                          {isUpdating ? "Updating..." : "Update"}
                        </button>

                        <button
                          onClick={() => {
                            setShowPasswordForm(false);
                            setPassword("");
                            setConfirmPassword("");
                          }}
                          disabled={isUpdating}
                          className="flex-1 bg-neutral-100 text-neutral-700
                            border border-neutral-200 py-2.5 px-4 rounded-xl
                            hover:bg-neutral-200 disabled:opacity-50
                            disabled:cursor-not-allowed transition-all
                            duration-300 font-medium text-xs"
                        >
                          Cancel
                        </button>

                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* =========================
                  ACCOUNT DETAILS
              ========================== */}

              <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/90 overflow-hidden">

                <div className="bg-neutral-100/70 px-6 py-4 border-b border-neutral-200">

                  <h3 className="text-lg font-bold text-neutral-900 tracking-tight">
                    Account Details
                  </h3>

                </div>

                <div className="p-6 space-y-4 text-sm">

                  <div className="flex justify-between items-center gap-3">

                    <span className="text-neutral-500">
                      Account ID
                    </span>

                    <span className="font-semibold text-neutral-900">
                      #{user.id}
                    </span>

                  </div>

                  <div className="flex justify-between items-center gap-3">

                    <span className="text-neutral-500">
                      Account Role
                    </span>

                    <span className="font-semibold text-neutral-900 capitalize">
                      {user.role}
                    </span>

                  </div>

                  {isSeller && (
                    <>
                      <div className="flex justify-between items-center gap-3">

                        <span className="text-neutral-500">
                          Business Type
                        </span>

                        <span className="font-semibold text-neutral-900">
                          {getBusinessTypeLabel(businessType)}
                        </span>

                      </div>

                      <div className="flex justify-between items-center gap-3">

                        <span className="text-neutral-500">
                          Applied On
                        </span>

                        <span className="font-semibold text-neutral-900">
                          {formatDate(sellerApplication?.createdAt)}
                        </span>

                      </div>
                    </>
                  )}

                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default MyProfile;