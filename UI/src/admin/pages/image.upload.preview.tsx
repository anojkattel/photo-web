// This is a JSX helper (not a nested React component), so it does not remount
import { Upload, Image } from "lucide-react";
import { DEFAULT_ALLOWED_TYPES, getImageURL } from "../../utility/image.utility";
import type { ChangeEvent } from "react";

export interface ImageUploadPreviewProps<TField extends string> {
  label: string;
  labelClass: string;
  field: TField;
  imagePreviews: Partial<Record<TField, string>>;
  handleImageUpload: (event: ChangeEvent<HTMLInputElement>, field: TField) => void;
  handleRemoveImage: (field: TField) => void;
  currentImage?: string | null;
  maxSizeLabel?: string;
  accept?: string[];
}

export function renderImageUpload<TField extends string>({
  label,
  labelClass,
  field,
  imagePreviews,
  handleImageUpload,
  handleRemoveImage,
  currentImage,
  maxSizeLabel = "Maximum file size: 1.5 MB",
  accept = DEFAULT_ALLOWED_TYPES,
}: ImageUploadPreviewProps<TField>) {
  const inputId = `image-upload-${field}`;
  const imageSource = imagePreviews[field] || (currentImage ? getImageURL(currentImage) : "");
  return (
    <>
      {/* IMAGE UPLOAD */}
      <div>
        <label className={labelClass}>Hero Image</label>

        <div className="rounded-2xl border-2 border-dashed border-gray-300 p-5 transition hover:border-amber-400 dark:border-white/20">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-500">
              <Upload size={25} />
            </div>

            <h3 className="text-sm font-bold">Upload About Hero Image</h3>

            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              JPG, PNG, WEBP and other image formats.
            </p>

            <label
              htmlFor={inputId}
              className="mt-4 flex cursor-pointer items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-black hover:bg-amber-300"
            >
              <Upload size={17} />
              Choose Image
            </label>

            <input
              id={inputId}
              type="file"
              accept="image/*"
              onChange={(event) => handleImageUpload(event, field)}
              className="hidden"
            />
            <p className="mt-2 text-xs text-gray-400">{maxSizeLabel}</p>
          </div>
        </div>
      </div>

      {/* IMAGE PREVIEW */}

      <div>
        <div className="mb-2 flex items-center justify-between gap-3">
          <label className={labelClass}>{label} Preview</label>

          {imageSource && (
            <button
              type="button"
              onClick={() => handleRemoveImage(field)}
              className="text-xs font-semibold text-red-500"
            >
              Remove Image
            </button>
          )}
        </div>

        <div className="relative h-56 overflow-hidden rounded-xl bg-gray-100 dark:bg-[#242424]">
          {imageSource ? (
            <img src={imageSource} alt={label} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-gray-400">
              <Image size={35} className="mb-2" />
              <p className="text-sm">No image selected</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
