import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ImagePlus,
  Loader2,
  Store,
  X,
} from "lucide-react";
import { useCreateSellerApplicationMutation } from "../../feature/seller-application/sellerApplicationApi";
import CustomerNavbar from "./NavbarCust";

const businessTypes = [
  {
    value: "brand",
    label: "Brand",
    description: "Sell products to individual customers and wholesalers.",
  },
  {
    value: "wholesaler",
    label: "Wholesaler",
    description: "Purchase in bulk from brands and supply retailers.",
  },
  {
    value: "retailer",
    label: "Retailer",
    description: "Purchase from wholesalers and sell to individual customers.",
  },
];

const inputClass = (error) =>
  `w-full rounded-xl border bg-white px-4 py-3 text-sm text-neutral-900
    placeholder:text-neutral-400 outline-none transition
    focus:ring-2 disabled:cursor-not-allowed disabled:bg-neutral-50
    ${
      error
        ? "border-red-400 focus:border-red-500 focus:ring-red-100"
        : "border-neutral-200 hover:border-neutral-400 focus:border-neutral-900 focus:ring-neutral-200"
    }`;

const FormField = ({ id, label, error, count, children }) => (
  <div className="space-y-2">
    <label
      htmlFor={id}
      className="block text-sm font-semibold text-neutral-800"
    >
      {label} <span className="text-neutral-400">*</span>
    </label>

    {children}

    {(error || count) && (
      <div className="flex items-start justify-between gap-3 text-xs">
        <p
          id={`${id}-error`}
          className="text-red-600"
          role={error ? "alert" : undefined}
        >
          {error}
        </p>

        {count && (
          <span className="ml-auto shrink-0 tabular-nums text-neutral-500">
            {count}
          </span>
        )}
      </div>
    )}
  </div>
);

const ImageUpload = ({
  id,
  label,
  description,
  file,
  error,
  onChange,
  isLogo,
}) => {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  const clearImage = () => {
    if (inputRef.current) inputRef.current.value = "";
    onChange(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-sm font-semibold text-neutral-800"
        >
          {label}
        </label>

        <span className="text-xs text-neutral-500">
          Optional
        </span>
      </div>

      <div
        className={`overflow-hidden rounded-2xl border bg-white
        ${error ? "border-red-300" : "border-neutral-200"}`}
      >
        <div
          className={`flex items-center justify-center overflow-hidden bg-neutral-100
          ${isLogo ? "h-32" : "aspect-[16/7]"}`}
        >
          {preview ? (
            <img
              src={preview}
              alt={`${label} preview`}
              className={
                isLogo
                  ? "h-24 w-24 rounded-xl border border-neutral-200 bg-white object-contain"
                  : "h-full w-full object-cover"
              }
            />
          ) : (
            <div className="flex flex-col items-center gap-2 px-3 text-center text-neutral-500">
              <ImagePlus className="h-6 w-6" />
              <span className="text-xs">
                No image selected
              </span>
            </div>
          )}
        </div>

        <div className="space-y-3 p-3">
          <p className="text-xs leading-relaxed text-neutral-500">
            {description}
          </p>

          {file && (
            <p
              className="truncate text-xs font-medium text-neutral-700"
              title={file.name}
            >
              {file.name}
            </p>
          )}

          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              id={id}
              type="file"
              accept="image/*"
              onChange={(e) =>
                onChange(e.target.files?.[0] || null)
              }
              className="peer sr-only"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${id}-error` : undefined}
            />

            <label
              htmlFor={id}
              className="flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-2
                rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-xs font-semibold
                text-neutral-800 transition hover:border-neutral-900 hover:bg-neutral-100
                peer-focus-visible:ring-2 peer-focus-visible:ring-neutral-500"
            >
              <ImagePlus className="h-4 w-4 shrink-0" />
              {file ? "Change image" : "Choose image"}
            </label>

            {(file || error) && (
              <button
                type="button"
                onClick={clearImage}
                aria-label={`Remove ${label.toLowerCase()}`}
                className="rounded-lg border border-neutral-200 p-2.5
                  text-neutral-500 transition hover:border-red-300 hover:text-red-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {error && (
            <p
              id={`${id}-error`}
              role="alert"
              className="text-xs text-red-600"
            >
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

const BecomeSeller = () => {
  const [
    createApplication,
    { isLoading, isSuccess, isError, error },
  ] = useCreateSellerApplicationMutation();

  const [formData, setFormData] = useState({
    storeName: "",
    businessType: "",
    storeDescription: "",
    phone: "",
    address: "",
  });

  const [logoFile, setLogoFile] = useState(null);
  const [coverImageFile, setCoverImageFile] = useState(null);

  const [localErrors, setLocalErrors] = useState({});

  const [fileErrors, setFileErrors] = useState({
    logo: "",
    coverImage: "",
  });

  const selectedBusiness = businessTypes.find(
    (type) => type.value === formData.businessType
  );

  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setLocalErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Handle image selection
  const handleImageChange = (field, file) => {
    const setFile =
      field === "logo" ? setLogoFile : setCoverImageFile;

    let message = "";

    if (file && !file.type.startsWith("image/")) {
      message = "Please select an image file.";
    } else if (file && file.size > 5 * 1024 * 1024) {
      message = "Image size cannot exceed 5 MB.";
    }

    setFile(message ? null : file);

    setFileErrors((prev) => ({
      ...prev,
      [field]: message,
    }));
  };

  // Form validation
  const validateForm = () => {
    const errors = {};

    if (!formData.storeName.trim()) {
      errors.storeName = "Store name is required.";
    } else if (formData.storeName.length > 100) {
      errors.storeName =
        "Store name cannot exceed 100 characters.";
    }

    if (
      !businessTypes.some(
        (type) => type.value === formData.businessType
      )
    ) {
      errors.businessType =
        "Please select your business type.";
    }

    if (!formData.storeDescription.trim()) {
      errors.storeDescription =
        "Store description is required.";
    } else if (formData.storeDescription.length > 1000) {
      errors.storeDescription =
        "Description cannot exceed 1000 characters.";
    }

    if (!formData.phone.trim()) {
      errors.phone = "Phone number is required.";
    } else if (formData.phone.length > 20) {
      errors.phone =
        "Phone number cannot exceed 20 characters.";
    }

    if (!formData.address.trim()) {
      errors.address = "Business address is required.";
    } else if (formData.address.length > 255) {
      errors.address =
        "Address cannot exceed 255 characters.";
    }

    setLocalErrors(errors);

    return (
      Object.keys(errors).length === 0 &&
      !Object.values(fileErrors).some(Boolean)
    );
  };

  // Submit seller application
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isLoading || !validateForm()) return;

    const payload = new FormData();

    payload.append("storeName", formData.storeName.trim());
    payload.append("businessType", formData.businessType);
    payload.append(
      "storeDescription",
      formData.storeDescription.trim()
    );
    payload.append("phone", formData.phone.trim());
    payload.append("address", formData.address.trim());

    if (logoFile) {
      payload.append("logo", logoFile);
    }

    if (coverImageFile) {
      payload.append("coverImage", coverImageFile);
    }

    try {
      await createApplication(payload).unwrap();
    } catch (err) {
      console.error("Failed to submit application:", err);
    }
  };

  const errorMessage = Array.isArray(error?.data?.message)
    ? error.data.message.join(" ")
    : typeof error?.data?.message === "string"
    ? error.data.message
    : "Please verify your business details and try again.";

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 antialiased">
      <CustomerNavbar />

      <main className="mx-auto max-w-5xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">

        {/* Back Button */}
        <Link
          to="/customer-dashboard"
          className="group mb-7 inline-flex items-center gap-2 text-sm font-medium
            text-neutral-500 transition hover:text-neutral-900"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Back to Dashboard
        </Link>

        {/* Page Header */}
        <header className="mb-8 flex flex-col items-start gap-4">

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-900 text-white">
            <Store className="h-6 w-6" />
          </div>

          <div>
            <h1 className="text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
              Become a Seller
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-base">
              Choose your business type and tell us about your
              store. Your application will be reviewed before
              your seller account is activated.
            </p>
          </div>
        </header>

        {/* Success State */}
        {isSuccess ? (
          <div
            role="status"
            className="rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-sm sm:p-12"
          >
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-7 w-7" />
            </div>

            <h2 className="text-2xl font-semibold tracking-tight">
              Application submitted
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-neutral-500">
              Your {selectedBusiness?.label.toLowerCase()} application
              is pending admin review. You can sign in again to access
              your seller dashboard once it is approved.
            </p>

            <Link
              to="/customer-dashboard"
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl
                bg-neutral-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-700"
            >
              Back to Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (

          /* Application Form */
          <form
            onSubmit={handleSubmit}
            noValidate
            className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm"
          >
            <fieldset
              disabled={isLoading}
              className="min-w-0"
            >
              <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.72fr)]">

                {/* =========================
                    BUSINESS INFORMATION
                ========================== */}
                <section className="min-w-0 space-y-6 p-6 sm:p-8">

                  <div className="border-b border-neutral-100 pb-4">
                    <h2 className="text-lg font-semibold tracking-tight">
                      Business information
                    </h2>

                    <p className="mt-1 text-sm text-neutral-500">
                      Provide your business and contact details.
                    </p>
                  </div>

                  {/* Store Name */}
                  <FormField
                    id="storeName"
                    label="Store name"
                    error={localErrors.storeName}
                    count={`${formData.storeName.length}/100`}
                  >
                    <input
                      id="storeName"
                      name="storeName"
                      type="text"
                      value={formData.storeName}
                      onChange={handleChange}
                      maxLength={100}
                      required
                      aria-invalid={Boolean(localErrors.storeName)}
                      aria-describedby={
                        localErrors.storeName
                          ? "storeName-error"
                          : undefined
                      }
                      className={inputClass(localErrors.storeName)}
                      placeholder="e.g. Apex Accessories"
                    />
                  </FormField>

                  {/* Business Type Dropdown */}
                  <FormField
                    id="businessType"
                    label="Business type"
                    error={localErrors.businessType}
                  >
                    <div className="relative">
                      <select
                        id="businessType"
                        name="businessType"
                        value={formData.businessType}
                        onChange={handleChange}
                        required
                        aria-invalid={Boolean(localErrors.businessType)}
                        aria-describedby={
                          localErrors.businessType
                            ? "businessType-error businessType-hint"
                            : "businessType-hint"
                        }
                        className={`${inputClass(
                          localErrors.businessType
                        )} appearance-none pr-10
                          ${
                            !formData.businessType
                              ? "!text-neutral-500"
                              : ""
                          }`}
                      >
                        <option value="" disabled>
                          Select business type
                        </option>

                        {businessTypes.map((type) => (
                          <option
                            key={type.value}
                            value={type.value}
                          >
                            {type.label}
                          </option>
                        ))}
                      </select>

                      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                    </div>

                    {/* Business Type Description */}
                    <p
                      id="businessType-hint"
                      className="rounded-lg bg-neutral-50 px-3 py-3 text-xs leading-relaxed text-neutral-600"
                    >
                      {selectedBusiness?.description ||
                        "Your selection determines which buying and selling features your store can access."}
                    </p>
                  </FormField>

                  {/* Phone Number */}
                  <FormField
                    id="phone"
                    label="Contact phone"
                    error={localErrors.phone}
                  >
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      maxLength={20}
                      required
                      autoComplete="tel"
                      aria-invalid={Boolean(localErrors.phone)}
                      aria-describedby={
                        localErrors.phone ? "phone-error" : undefined
                      }
                      className={inputClass(localErrors.phone)}
                      placeholder="e.g. 0300 1234567"
                    />
                  </FormField>

                  {/* Business Address */}
                  <FormField
                    id="address"
                    label="Business address"
                    error={localErrors.address}
                  >
                    <input
                      id="address"
                      name="address"
                      type="text"
                      value={formData.address}
                      onChange={handleChange}
                      maxLength={255}
                      required
                      autoComplete="street-address"
                      aria-invalid={Boolean(localErrors.address)}
                      aria-describedby={
                        localErrors.address ? "address-error" : undefined
                      }
                      className={inputClass(localErrors.address)}
                      placeholder="Street, area, city"
                    />
                  </FormField>

                  {/* Store Description */}
                  <FormField
                    id="storeDescription"
                    label="Store description"
                    error={localErrors.storeDescription}
                    count={`${formData.storeDescription.length}/1000`}
                  >
                    <textarea
                      id="storeDescription"
                      name="storeDescription"
                      value={formData.storeDescription}
                      onChange={handleChange}
                      maxLength={1000}
                      rows={4}
                      required
                      aria-invalid={Boolean(localErrors.storeDescription)}
                      aria-describedby={
                        localErrors.storeDescription
                          ? "storeDescription-error"
                          : undefined
                      }
                      className={`${inputClass(
                        localErrors.storeDescription
                      )} resize-y leading-relaxed`}
                      placeholder="Describe your business and the products you plan to sell."
                    />
                  </FormField>
                </section>

                {/* =========================
                    STORE BRANDING
                ========================== */}
                <aside className="min-w-0 space-y-6 border-t border-neutral-200 bg-neutral-50/70 p-6 sm:p-8 lg:border-l lg:border-t-0">

                  <div className="border-b border-neutral-200 pb-4">
                    <h2 className="text-lg font-semibold tracking-tight">
                      Store branding
                    </h2>

                    <p className="mt-1 text-sm text-neutral-500">
                      Add images to your storefront.
                    </p>
                  </div>

                  {/* Logo Upload */}
                  <ImageUpload
                    id="logo"
                    label="Store logo"
                    description="A square image works best. Max 5 MB."
                    isLogo
                    file={logoFile}
                    error={fileErrors.logo}
                    onChange={(file) =>
                      handleImageChange("logo", file)
                    }
                  />

                  {/* Cover Image Upload */}
                  <ImageUpload
                    id="coverImage"
                    label="Cover image"
                    description="A wide landscape image works best. Max 5 MB."
                    file={coverImageFile}
                    error={fileErrors.coverImage}
                    onChange={(file) =>
                      handleImageChange("coverImage", file)
                    }
                  />
                </aside>
              </div>

              {/* =========================
                  FORM FOOTER
              ========================== */}
              <div className="border-t border-neutral-200 px-6 py-5 sm:px-8">

                {/* Error Message */}
                {isError && (
                  <div
                    role="alert"
                    className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    <p className="font-medium">
                      Could not submit your application.
                    </p>

                    <p className="mt-1 text-xs leading-relaxed">
                      {errorMessage}
                    </p>
                  </div>
                )}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                  <p className="text-xs leading-relaxed text-neutral-500">
                    Fields marked with * are required.
                  </p>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl
                      bg-neutral-900 px-6 py-3.5 text-sm font-semibold text-white transition
                      hover:bg-neutral-700 focus-visible:ring-2 focus-visible:ring-neutral-500
                      disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting Application...
                      </>
                    ) : (
                      <>
                        Submit Seller Application
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </fieldset>
          </form>
        )}
      </main>
    </div>
  );
};

export default BecomeSeller;