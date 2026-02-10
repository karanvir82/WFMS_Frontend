"use client";

import { useRef, useEffect, useState } from "react";
import { Camera, XCircle, RefreshCw, Upload } from "lucide-react";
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

  const [photo, setPhoto] = useState<PhotoItem | null>(null);
  const [showCamera, setShowCamera] = useState(true);
  const [cameraError, setCameraError] = useState("");

  const { openPicker, inputProps } = useFilePicker(
    (file, preview) => handleNewPhoto(file, preview),
    { accept: "image/*", maxSizeMB: 5, multiple: false }
  );

  useEffect(() => {
    if (!isOpen) return;

    startCamera();

    return () => {
      stopCamera();
      setPhoto(null);
      setShowCamera(true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || typeof navigator === "undefined" || !(navigator as any).permissions)
      return;

    let permStatus: PermissionStatus | null = null;

    const handleChange = () => {
      if (!permStatus) return;
      if (permStatus.state === "granted") {
        startCamera();
      } else if (permStatus.state === "denied") {
        setCameraError("Camera not accessible");
        stopCamera();
      }
    };

    (async () => {
      try {
        // some browsers support 'camera' permission name; use any to avoid TS errors
        // @ts-ignore
        permStatus = await (navigator as any).permissions.query({ name: "camera" });
        if (permStatus) {
          permStatus.onchange = handleChange;
        }
      } catch {
        // permissions API or 'camera' name not supported — ignore
      }
    })();

    return () => {
      if (permStatus) permStatus.onchange = null;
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

    handleNewPhoto(file, preview);
  };

  const handleNewPhoto = (file: File, preview: string) => {
    setPhoto({ file, preview });
    setShowCamera(false);
    stopCamera();
  };

  const retake = () => {
    setPhoto(null);
    setShowCamera(true);
    startCamera();
  };

  const done = () => {
    if (photo) {
      onCapture(photo.file, photo.preview); // ✅ send only final image
    }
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
            <h3 className="text-base font-semibold text-gray-900">
              Receipt Capture
            </h3>
            <Button variant="ghost" size="xs" onClick={done}>
              <XCircle size={18} />
            </Button>
          </div>

          {/* Body */}
          <div className="p-4">
            <div className="border mb-4 overflow-hidden">
              {showCamera ? (
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-56 object-cover"
                />
              ) : photo ? (
                <img
                  src={photo.preview}
                  className="w-full h-56 object-cover"
                />
              ) : null}
            </div>

            {cameraError && (
              <>
                <p className="text-center text-sm text-red-500 mb-3">{cameraError}</p>
               
              </>
            )}

            {/* Actions */}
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
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  leftIcon={<RefreshCw size={16} />}
                  onClick={retake}
                >
                  Retake
                </Button>
                <Button variant="primary" onClick={done}>
                  Done
                </Button>
              </div>
            )}
          </div>

          <input {...inputProps} className="hidden" />
        </div>
      </div>
    </Portal>
  );
};