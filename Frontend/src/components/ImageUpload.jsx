import { useEffect, useState } from "react";
import { ImagePlus } from "lucide-react";

const MAX_SIZE = 4 * 1024 * 1024;

function ImageUpload({ currentImage, onChange, error }) {
  const [preview, setPreview] = useState(null);
  const [sizeError, setSizeError] = useState("");

  // Object URLs hold the file in memory until they are released.
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const handleChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > MAX_SIZE) {
      setSizeError("Choose an image smaller than 4 MB.");
      return;
    }
    setSizeError("");
    setPreview(URL.createObjectURL(file));
    onChange(file);
  };

  const image = preview || currentImage;

  return (
    <div>
      <span className="label">Banner image</span>
      <label className="relative flex aspect-[16/9] flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed border-line bg-surface text-muted focus-within:border-brand hover:border-brand">
        {image && <img src={image} alt="Banner preview" className="absolute inset-0 size-full object-cover" />}
        <span className={`flex items-center gap-2 ${image ? "absolute right-3 bottom-3 rounded-lg bg-surface px-3 py-2 text-ink" : ""}`}>
          <ImagePlus size={20} aria-hidden="true" /> {image ? "Change image" : "Choose an image (JPEG, PNG or WebP, up to 4 MB)"}
        </span>
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={handleChange} />
      </label>
      {(sizeError || error) && <p role="alert" className="field-error">{sizeError || error}</p>}
    </div>
  );
}

export default ImageUpload;
