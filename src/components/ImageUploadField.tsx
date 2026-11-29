import React, { useState } from "react";
import { Upload, Loader2, Image as ImageIcon } from "lucide-react";
import { compressImageFileToDataUrl } from "@/src/lib/firestoreService";
import { useToast } from "@/src/contexts/ToastContext";

interface ImageUploadFieldProps {
  label: string;
  name: string;
  value: string;
  onChange: (newVal: string) => void;
  required?: boolean;
}

export default function ImageUploadField({
  label,
  name,
  value,
  onChange,
  required = true,
}: ImageUploadFieldProps) {
  const [isUploading, setIsUploading] = useState(false);
  const { showToast } = useToast();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image file (JPG, PNG, WebP).", "error");
      return;
    }

    try {
      setIsUploading(true);
      const dataUrl = await compressImageFileToDataUrl(file);
      onChange(dataUrl);
      showToast("Image uploaded & optimized successfully.", "success");
    } catch (err: any) {
      showToast(err?.message || "Failed to process image.", "error");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{label}</label>
        <label className="inline-flex items-center gap-1.5 text-[10px] font-bold text-amber-500 uppercase tracking-widest cursor-pointer hover:text-amber-600">
          {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          {isUploading ? "Optimizing..." : "Upload File"}
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        </label>
      </div>

      <input
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://... or upload an image file"
        required={required}
        className="w-full px-5 py-3.5 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 outline-none focus:border-amber-500 transition-all text-sm text-zinc-900 dark:text-white"
      />

      {value && (
        <div className="flex items-center gap-3 p-2 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-700">
          <img
            src={value}
            alt="Preview"
            className="w-12 h-12 rounded-lg object-cover bg-zinc-200 dark:bg-zinc-700 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-1">
              <ImageIcon className="w-3 h-3" /> Preview Active
            </p>
            <p className="text-xs text-zinc-500 truncate">
              {value.startsWith("data:") ? "Uploaded & Compressed Image" : value}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
