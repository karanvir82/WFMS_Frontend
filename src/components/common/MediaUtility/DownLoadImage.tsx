"use client";
import React, { useState } from "react";
import Portal from "../Portal";
import { Button } from "@/components/Admin/ui/button";

interface DownloadableImageProps {
  src: string;
  fileName?: string;
  className?: string;
}

const DownloadableImage: React.FC<DownloadableImageProps> = ({
  src,
  fileName = "receipt.png",
  className = "",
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
        alt="receipt"
        className={`cursor-pointer hover:opacity-80 ${className}`}
        title="Click to view image"
        onClick={() => setPreviewOpen(true)}
      />

      {/* Preview Modal */}
      {previewOpen && (
        <Portal>
          <div
            className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4"
            onClick={() => setPreviewOpen(false)}
          >
            <div
              className="bg-white rounded-lg shadow-lg max-w-full max-h-[50vh] flex flex-col items-center p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={src}
                alt="receipt preview"
                className="max-w-[70vw] max-h-[40vh] rounded-md"
              />

              <div className="flex gap-4 mt-4 mb-3">
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleDownload}
                >
                  Download
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setPreviewOpen(false)}
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </>
  );
};

export default DownloadableImage;
