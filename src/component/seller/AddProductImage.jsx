import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAddProductImageMutation } from "../../feature/product/productApi";
import {
  FaCloudUploadAlt,
  FaTimesCircle,
  FaCheckCircle,
  FaSpinner,
  FaImage,
  FaExclamationCircle,
} from "react-icons/fa";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const AddProductImage = ({ productId }) => {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [localError, setLocalError] = useState("");

  const [
    addImage,
    { isLoading, isSuccess, isError, error, reset },
  ] = useAddProductImageMutation();

  const fileInputRef = useRef(null);
  const dragCounterRef = useRef(0);

  const numericId = Number(productId);

  const isValidProductId =
    Number.isSafeInteger(numericId) && numericId > 0;

  // =========================
  // IMAGE PREVIEW
  // =========================

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(file);

    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  // Auto-clear success message
  useEffect(() => {
    if (isSuccess) {
      const timer = setTimeout(() => {
        reset();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isSuccess, reset]);

  // =========================
  // FILE VALIDATION
  // =========================

  const validateFile = (selectedFile) => {
    if (!selectedFile) {
      return "Please select an image.";
    }

    if (!ALLOWED_IMAGE_TYPES.includes(selectedFile.type)) {
      return "Only JPG, PNG, WEBP and GIF images are allowed.";
    }

    if (selectedFile.size === 0) {
      return "The selected image is empty.";
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      return "Image size must not exceed 10 MB.";
    }

    return "";
  };

  // Handle selected or dropped file
  const selectFile = (selectedFile) => {
    if (isLoading) return;

    reset();
    setLocalError("");

    const validationError = validateFile(selectedFile);

    if (validationError) {
      setFile(null);
      setLocalError(validationError);
      return;
    }

    setFile(selectedFile);
  };

  // =========================
  // FILE SELECTION
  // =========================

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (selectedFile) {
      selectFile(selectedFile);
    }

    // Allow selecting the same file again
    e.target.value = "";
  };

  const handleBrowse = () => {
    if (!isLoading) {
      fileInputRef.current?.click();
    }
  };

  // =========================
  // DRAG AND DROP
  // =========================

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isLoading) return;

    dragCounterRef.current += 1;
    setDragActive(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isLoading) {
      e.dataTransfer.dropEffect = "copy";
    } else {
      e.dataTransfer.dropEffect = "none";
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isLoading) return;

    dragCounterRef.current = Math.max(
      0,
      dragCounterRef.current - 1
    );

    if (dragCounterRef.current === 0) {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();

    dragCounterRef.current = 0;
    setDragActive(false);

    if (isLoading) return;

    const droppedFile = e.dataTransfer.files?.[0];

    if (droppedFile) {
      selectFile(droppedFile);
    }
  };

  // =========================
  // REMOVE IMAGE
  // =========================

  const removeFile = () => {
    if (isLoading) return;

    setFile(null);
    setLocalError("");
    reset();

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // =========================
  // UPLOAD PRODUCT IMAGE
  // =========================

  const handleSubmit = async () => {
    if (isLoading) return;

    setLocalError("");

    if (!isValidProductId) {
      setLocalError("Invalid product ID.");
      return;
    }

    const validationError = validateFile(file);

    if (validationError) {
      setLocalError(validationError);
      return;
    }

    try {
      await addImage({
        productId: numericId,
        file,
      }).unwrap();

      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      console.error("Image upload failed:", err);
    }
  };

  // =========================
  // FILE SIZE FORMATTER
  // =========================

  const formatFileSize = (bytes) => {
    if (!bytes) return "0 Bytes";

    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return (
      parseFloat(
        (bytes / Math.pow(k, i)).toFixed(2)
      ) +
      " " +
      sizes[i]
    );
  };

  const apiErrorMessage = Array.isArray(error?.data?.message)
    ? error.data.message.join(", ")
    : error?.data?.message ||
      "Unable to upload image. Please try again.";

  if (!isValidProductId) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">

        <FaExclamationCircle className="shrink-0" />

        Invalid Product ID

      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4 border-t border-neutral-200 pt-6">

      {/* =========================
          SECTION HEADER
      ========================== */}

      <div className="flex items-center gap-3">

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-100 text-neutral-900">

          <FaImage className="text-base" />

        </div>

        <div>

          <h4 className="text-sm font-bold tracking-tight text-neutral-950">
            Product Media
          </h4>

          <p className="mt-0.5 text-xs text-neutral-500">
            Upload images to your product listing.
          </p>

        </div>

      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        disabled={isLoading}
        className="hidden"
      />

      {/* =========================
          DRAG AND DROP AREA
      ========================== */}

      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300 ${
          dragActive
            ? "border-black bg-neutral-100"
            : file
            ? "border-neutral-300 bg-neutral-50"
            : "border-neutral-200 bg-neutral-50/50 hover:border-neutral-400 hover:bg-white"
        } ${
          isLoading ? "pointer-events-none opacity-70" : ""
        }`}
      >

        <AnimatePresence mode="wait">

          {!file ? (

            /* Empty Upload State */
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col items-center justify-center px-5 py-9 text-center"
            >

              <motion.div
                animate={{
                  scale: dragActive ? 1.08 : 1,
                }}
                transition={{ duration: 0.2 }}
                className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors ${
                  dragActive
                    ? "border-black bg-black text-white"
                    : "border-neutral-200 bg-white text-neutral-700"
                }`}
              >

                <FaCloudUploadAlt className="text-2xl" />

              </motion.div>

              <h5 className="text-sm font-bold text-neutral-950">

                {dragActive
                  ? "Drop your image here"
                  : "Drag and drop your product image"}

              </h5>

              <p className="mt-1.5 text-xs text-neutral-500">
                Or select an image from your device.
              </p>

              {/* Browse Button */}
              <motion.button
                type="button"
                onClick={handleBrowse}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={isLoading}
                className="mt-5 rounded-xl border border-neutral-300 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-900 shadow-sm transition-all duration-200 hover:border-black hover:bg-neutral-100"
              >
                Browse Files
              </motion.button>

              <p className="mt-4 text-[11px] leading-relaxed text-neutral-400">
                JPG, PNG, WEBP, GIF · Maximum 10 MB
              </p>

            </motion.div>

          ) : (

            /* Selected Image Preview */
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="p-4 sm:p-5"
            >

              <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">

                {/* Preview Image */}
                <div className="relative flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-white sm:w-36">

                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Selected product image preview"
                      className="h-full w-full object-contain p-2"
                    />
                  ) : (
                    <FaImage className="text-3xl text-neutral-300" />
                  )}

                  {/* Loading Overlay */}
                  {isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-sm">

                      <FaSpinner className="animate-spin text-xl text-neutral-900" />

                    </div>
                  )}

                </div>

                {/* Image Information */}
                <div className="min-w-0 flex-1">

                  <div className="mb-2 inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">

                    <FaCheckCircle className="text-[10px]" />

                    Ready to upload

                  </div>

                  <h5
                    title={file.name}
                    className="break-all text-sm font-bold text-neutral-900"
                  >
                    {file.name}
                  </h5>

                  <div className="mt-1.5 flex items-center gap-2 text-xs text-neutral-500">

                    <span>
                      {formatFileSize(file.size)}
                    </span>

                    <span className="h-1 w-1 rounded-full bg-neutral-300" />

                    <span className="uppercase">
                      {file.type.split("/")[1]}
                    </span>

                  </div>

                  {/* Change and Remove Buttons */}
                  <div className="mt-4 flex flex-wrap items-center gap-2">

                    <button
                      type="button"
                      onClick={handleBrowse}
                      disabled={isLoading}
                      className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:border-black hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Change Image
                    </button>

                    <button
                      type="button"
                      onClick={removeFile}
                      disabled={isLoading}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                      <FaTimesCircle />

                      Remove

                    </button>

                  </div>
                </div>
              </div>

            </motion.div>

          )}

        </AnimatePresence>

      </div>

      {/* =========================
          UPLOAD BUTTON
      ========================== */}

      <AnimatePresence>
        {file && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.2 }}
          >

            <motion.button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading || !file}
              whileHover={{
                scale: isLoading ? 1 : 1.01,
              }}
              whileTap={{
                scale: isLoading ? 1 : 0.98,
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-black bg-black px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
            >

              {isLoading ? (

                <>
                  <FaSpinner className="animate-spin" />

                  Uploading Image...
                </>

              ) : (

                <>
                  <FaCloudUploadAlt className="text-base" />

                  Upload Product Image
                </>

              )}

            </motion.button>

            {/* Upload Status */}
            {isLoading && (
              <div className="mt-3 space-y-2">

                <div
                  role="progressbar"
                  aria-label="Uploading product image"
                  className="h-1.5 overflow-hidden rounded-full bg-neutral-200"
                >

                  <motion.div
                    initial={{ x: "-100%" }}
                    animate={{ x: "300%" }}
                    transition={{
                      duration: 1.3,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="h-full w-1/3 rounded-full bg-neutral-900"
                  />

                </div>

                <p className="text-center text-[11px] text-neutral-500">
                  Please wait while your image is being uploaded.
                </p>

              </div>
            )}

          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================
          SUCCESS & ERROR STATES
      ========================== */}

      <AnimatePresence>

        {/* Success Message */}
        {isSuccess && (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            role="status"
            className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4"
          >

            <FaCheckCircle className="mt-0.5 shrink-0 text-emerald-600" />

            <div>

              <h5 className="text-sm font-semibold text-emerald-800">
                Image uploaded successfully
              </h5>

              <p className="mt-1 text-xs leading-relaxed text-emerald-700">
                Your image has been added to the product listing.
              </p>

            </div>

          </motion.div>
        )}

        {/* Error Message */}
        {(localError || isError) && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
          >

            <FaExclamationCircle className="mt-0.5 shrink-0 text-red-600" />

            <div className="min-w-0 flex-1">

              <h5 className="text-sm font-semibold text-red-800">
                Unable to upload image
              </h5>

              <p className="mt-1 break-words text-xs leading-relaxed text-red-700">
                {localError || apiErrorMessage}
              </p>

            </div>

            <button
              type="button"
              aria-label="Dismiss error"
              onClick={() => {
                setLocalError("");
                reset();
              }}
              className="shrink-0 text-red-400 transition hover:text-red-700"
            >

              <FaTimesCircle className="text-sm" />

            </button>

          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
};

export default AddProductImage;