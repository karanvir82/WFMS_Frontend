"use client";
import React, { useState } from "react";
import { X, Download,ExternalLink } from "lucide-react";
import Portal from "../Portal";
import { Button } from "@/components/Admin/ui/button";

interface DownloadableImageProps {
  src: string;
  fileName?: string;
  className?: string;
  alt?: string;
}

const DownloadableImage: React.FC<DownloadableImageProps> = ({
  src,
  fileName = "receipt.png",
  className = "",
  alt = "receipt",
}) => {
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = src;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      {/* Thumbnail */}
      <img
        src={src}
        alt={alt}
        className={`cursor-pointer hover:opacity-80 rounded-md border border-gray-200 ${className}`}
        title="Click to view image"
        onClick={() => setPreviewOpen(true)}
      />

      {/* Preview Modal */}
      {previewOpen && (
        <Portal>
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setPreviewOpen(false)}
          >
            <div
              className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900">
                  Download Image
                </h3>
                <button
                  onClick={() => setPreviewOpen(false)}
                  className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                  aria-label="Close preview"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Image Preview */}
              <div className="pt-4 flex items-center justify-center bg-gray-50">
                <img
                  src={src}
                  alt={alt}
                  className="max-w-full max-h-[40vh] rounded-lg shadow-sm object-contain"
                />
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
                <div className="flex justify-center gap-2">
                  <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(src, "_blank")}
                  className="flex items-center gap-2"
                >
                  <ExternalLink size={16} />
                  Open Original
                </Button>
                  <Button
                    variant="primary"
                    onClick={handleDownload}
                    leftIcon={<Download className="w-4 h-4" />}
                  >
                    Download
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </>
  );
};

export default DownloadableImage;