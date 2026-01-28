"use client";

import { useRef, useEffect, useState } from "react";
import {
  Camera,
  XCircle,
  RefreshCw,
  Upload,
} from "lucide-react";
import Portal from "../Portal";
import { Button } from "@/components/Admin/ui/button";
import { useFilePicker } from "./UseFilePicker";

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (file: File, preview: string) => void;
}

interface PhotoItem {
  file: File;
  preview: string;
}

const dataURLtoFile = (dataUrl: string, filename: string) => {
  const arr = dataUrl.split(",");
  const mime = arr[0].match(/:(.*?);/)![1];
  const bstr = atob(arr[1]);
  const u8arr = new Uint8Array(bstr.length);

  for (let i = 0; i < bstr.length; i++) {
    u8arr[i] = bstr.charCodeAt(i);
  }

  return new File([u8arr], filename, { type: mime });
};

export const CameraModal: React.FC<CameraModalProps> = ({
  isOpen,
  onClose,
  onCapture,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [showCamera, setShowCamera] = useState(true);
  const [cameraError, setCameraError] = useState("");

  const { openPicker, inputProps } = useFilePicker(
    (file, preview) => addPhoto(file, preview),
    { accept: "image/*", maxSizeMB: 5, multiple: true }
  );

  useEffect(() => {
    if (!isOpen) return;

    startCamera();

    return () => {
      stopCamera();
      setPhotos([]);
      setShowCamera(true);
    };
  }, [isOpen]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setCameraError("");
    } catch {
      setCameraError("Camera not accessible");
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    const preview = canvas.toDataURL("image/jpeg", 0.9);
    const file = dataURLtoFile(preview, `receipt_${Date.now()}.jpg`);

    addPhoto(file, preview);
    setShowCamera(false);
  };

  const addPhoto = (file: File, preview: string) => {
    setPhotos(prev => [...prev, { file, preview }]);
    onCapture(file, preview);
    setShowCamera(false);
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => {
      const updated = prev.filter((_, i) => i !== index);
      if (updated.length === 0) {
        setShowCamera(true);
        startCamera();
      }
      return updated;
    });
  };

  const clearAll = () => {
    setPhotos([]);
    setShowCamera(true);
    stopCamera();
    startCamera();
  };

  const done = () => {
    stopCamera();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Portal>
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
        <canvas ref={canvasRef} className="hidden" />

        <div className="w-full max-w-md bg-white rounded-xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <div>
              <h3 className="text-base font-semibold text-gray-900">
                Receipt Capture
              </h3>
              <p className="text-xs text-gray-500">
                {showCamera
                  ? "Align receipt clearly in frame"
                  : `${photos.length} photo(s) added`}
              </p>
            </div>
            <Button variant="ghost" size="xs" onClick={done}>
              <XCircle size={18} />
            </Button>
          </div>

          {/* Preview */}
          <div className="p-4">
            <div className=" overflow-hidden border mb-4">
              {showCamera ? (
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-56 object-cover"
                />
              ) : (
                <div className="grid grid-cols-3 gap-2 p-2">
                  {photos.map((p, i) => (
                    <div key={i} className="relative">
                      <img
                        src={p.preview}
                        className="w-full h-28 object-cover rounded-md border"
                      />
                      <button
                        onClick={() => removePhoto(i)}
                        className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-1"
                      >
                        <XCircle size={14} />
                      </button>
                      <span className="absolute bottom-1 left-1 text-[10px] bg-black/70 text-white px-1 rounded">
                        {i + 1}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cameraError && (
              <p className="text-center text-sm text-red-500 mb-3">
                {cameraError}
              </p>
            )}

            {/* Actions */}
            <div className="space-y-2">
              {showCamera ? (
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="primary"
                    leftIcon={<Camera size={16} />}
                    onClick={capturePhoto}
                  >
                    Capture
                  </Button>
                  <Button
                    variant="outline"
                    leftIcon={<Upload size={16} />}
                    onClick={openPicker}
                  >
                    Upload
                  </Button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      leftIcon={<Camera size={16} />}
                      onClick={() => {
                        setShowCamera(true);
                        stopCamera();
                        startCamera();
                      }}
                    >
                      Add More
                    </Button>
                    <Button
                      variant="outline"
                      leftIcon={<Upload size={16} />}
                      onClick={openPicker}
                    >
                      Upload More
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      leftIcon={<RefreshCw size={16} />}
                      className="text-red-600 hover:bg-red-50 bg-red-100"
                      onClick={clearAll}
                    >
                      Clear All
                    </Button>
                    <Button
                      variant="primary"
                      onClick={done}
                    >
                      Done ({photos.length})
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>

          <input {...inputProps} multiple className="hidden" />
        </div>
      </div>
    </Portal>
  );
};
