import type { ChangeEvent } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

/**
 * Returns the complete image URL.
 *
 * Supports:
 * 1. Absolute URLs (https://...)
 * 2. Backend uploaded image paths (/uploads/about/image.jpg)
 * 3. Empty or undefined image paths
 */
export function getImageURL(imagePath?: string | null): string {
  if (!imagePath) {
    return "";
  }

  // Already an absolute URL
  if (/^https?:\/\//i.test(imagePath)) {
    return imagePath;
  }

  // Remove duplicate slashes between base URL and image path
  const baseURL = API_BASE_URL?.replace(/\/+$/, "");
  const normalizedPath = imagePath.startsWith("/") ? imagePath : `/${imagePath}`;

  if (!baseURL) {
    console.error("VITE_API_BASE_URL is not configured.");
    return "";
  }

  return `${baseURL}${normalizedPath}`;
}

/* ----------------------------------------
   IMAGE TYPES
---------------------------------------- */

export type ImageMessageType = "success" | "error";

export type ShowImageMessage = (message: string, type?: ImageMessageType) => void;

/**
 * Validates an image selected by the user.
 */

interface ImageUtilityOptions {
  maxSize?: number;
  allowedTypes?: string[];
  showMessage: ShowImageMessage;
}

export interface ImageSelectionOptions extends ImageUtilityOptions {
  multiple?: boolean;
  maxFiles?: number;
}

export interface ImagePreviewMap {
  [key: string]: string;
}

/* ----------------------------------------
   IMAGE VALIDATION
---------------------------------------- */
export const DEFAULT_ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/heic",
  "image/heif",
];

/**
 * Validates one or multiple image files.
 */

export function validateImage(images: File | File[] | null, options: ImageUtilityOptions): boolean {
  const {
    maxSize = 1.5 * 1024 * 1024,
    allowedTypes = DEFAULT_ALLOWED_TYPES,
    showMessage,
  } = options;

  if (!images) return true;

  const files = Array.isArray(images) ? images : [images];

  for (const file of files) {
    if (!allowedTypes.includes(file.type)) {
      showMessage("Only JPG, PNG, WEBP and GIF images are allowed.", "error");
      return false;
    }

    if (file.size > maxSize) {
      showMessage(
        `Image "${file.name}" must be less than ${(maxSize / (1024 * 1024)).toFixed(1)} MB.`,
        "error"
      );
      return false;
    }
  }

  return true;
}

/* ----------------------------------------
   IMAGE FORM DATA
---------------------------------------- */

/**
 * Prepares FormData with content and image files.
 *
 * Single file:
 * formData.append("image", file)
 *
 * Multiple files:
 * formData.append("images", file)
 */

export function prepareImageFormData<T>(
  content: T,
  files: File | File[] | Record<string, File | null | undefined> | null,
  options: ImageUtilityOptions
): FormData | null {
  // Validate before preparing FormData
  if (files instanceof File || Array.isArray(files)) {
    if (!validateImage(files, options)) {
      return null;
    }
  } else if (files && typeof files === "object") {
    // Validate each selected image individually.
    const selectedFiles = Object.values(files).filter((file): file is File => file instanceof File);

    if (selectedFiles.length > 0 && !selectedFiles.every((file) => validateImage(file, options))) {
      return null;
    }
  }

  // Prepare FormData after successful validation
  const formData = new FormData();

  // Add content.
  formData.append("content", JSON.stringify(content));

  // Single image: existing implementation.
  if (files instanceof File) {
    formData.append("image", files);
  }

  // Multiple images: existing implementation.
  else if (Array.isArray(files)) {
    files.forEach((image) => {
      formData.append("images", image);
    });
  }

  // Individually named images: Home page implementation.
  else if (files && typeof files === "object") {
    Object.entries(files).forEach(([field, file]) => {
      if (file instanceof File) {
        formData.append(field, file);
      }
    });
  }

  return formData;
}

/* ----------------------------------------
   SINGLE IMAGE SELECTION
---------------------------------------- */

export function handleImageSelection(
  event: ChangeEvent<HTMLInputElement>,
  setSelectedImage: (file: File | null) => void,
  showMessage: ImageUtilityOptions["showMessage"],
  options: Omit<ImageSelectionOptions, "showMessage"> = {
    maxSize: 1.5 * 1024 * 1024,
    allowedTypes: DEFAULT_ALLOWED_TYPES,
  }
): void {
  const file = event.target.files?.[0];

  if (!file) return;

  const isValid = validateImage(file, { ...options, showMessage });

  if (!isValid) {
    event.target.value = "";
    return;
  }

  setSelectedImage(file);

  showMessage("Image selected successfully.", "success");

  event.target.value = "";
}

/* ----------------------------------------
   MULTIPLE IMAGE SELECTION
---------------------------------------- */

/**
 * Handles selecting multiple images.
 *
 * Invalid selections do not replace the previous selection.
 */
export function handleMultipleImageSelection(
  event: ChangeEvent<HTMLInputElement>,
  setSelectedImages: (files: File[]) => void,
  showMessage: ShowImageMessage,
  options?: Omit<ImageSelectionOptions, "showMessage">
): void {
  const files = Array.from(event.target.files ?? []);

  if (!files.length) return;

  const { multiple = true, maxFiles, ...validationOptions } = options ?? {};
  const selectedFiles = multiple ? files : files.slice(0, 1);
  if (maxFiles && selectedFiles.length > maxFiles) {
    showMessage(`You can select a maximum of ${maxFiles} images.`, "error");
    event.target.value = "";
    return;
  }
  const isValid = validateImage(selectedFiles, {
    ...validationOptions,
    showMessage,
  });

  if (!isValid) {
    event.target.value = "";
    return;
  }
  setSelectedImages(selectedFiles);

  showMessage(`${selectedFiles.length} image(s) selected successfully.`, "success");

  event.target.value = "";
}
