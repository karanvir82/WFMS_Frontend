"use client";
import { useRef, useEffect, useState } from "react";
import { Camera, XCircle, RefreshCw, Upload } from "lucide-react";
import Portal from "../Portal";
import { Button } from "@/components/Admin/ui/button";
import { useFilePicker } from "./UseFilePicker";


interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (imageDataUrl: string) => void;
}

export const CameraModal: React.FC<CameraModalProps> = ({
  isOpen,
  onClose,
  onCapture,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [cameraError, setCameraError] = useState("");
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const streamRef = useRef<MediaStream | null>(null);


  // 📁 File picker (gallery upload)
  const { openPicker, inputProps } = useFilePicker(
    (_, preview) => {
      stopCamera();
      setCapturedPhoto(preview);
    },
    { accept: "image/*", maxSizeMB: 5 }
  );

  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(startCamera, 50);

    return () => {
      clearTimeout(timer);
      stopCamera();
      setCapturedPhoto(null);
    };
  }, [isOpen]);

 const startCamera = async () => {
  try {
    const mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
    });

    streamRef.current = mediaStream;

    if (videoRef.current) {
      videoRef.current.srcObject = mediaStream;
      videoRef.current.play();
    }

    setCameraError("");
  } catch {
    setCameraError("Camera access denied or not available");
  }
};


const stopCamera = () => {
  streamRef.current?.getTracks().forEach(track => track.stop());
  streamRef.current = null;

  if (videoRef.current) {
    videoRef.current.srcObject = null;
  }
};

const handleClose = () => {
  stopCamera();
  setCapturedPhoto(null);
  onClose();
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
    setCapturedPhoto(canvas.toDataURL("image/jpeg"));
  };

 const retakePhoto = () => {
  stopCamera();
  setCapturedPhoto(null);
  startCamera();
};


  const usePhoto = () => {
    if (!capturedPhoto) return;
    onCapture(capturedPhoto);
    stopCamera();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Portal>
      <div className="fixed inset-0 bg-black/75 flex items-center justify-center z-50">
        <canvas ref={canvasRef} className="hidden" />

        <div className="bg-white p-3 rounded-lg max-w-md w-full mx-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-medium text-gray-13">
              Receipt
            </h3>
         <Button variant="ghost" size="xs" onClick={handleClose}>

              <XCircle size={20} />
            </Button>
          </div>

          <div className="relative bg-black rounded overflow-hidden mb-4">
            {!capturedPhoto ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-64 object-cover"
              />
            ) : (
              <img
                src={capturedPhoto}
                alt="Preview"
                className="w-full h-64 object-cover"
              />
            )}
          </div>

          {/* 🔘 ACTIONS */}
          <div className="flex justify-center gap-3 flex-wrap">
            {!capturedPhoto ? (
              <>
                <Button
                  variant="secondary"
                  leftIcon={<Camera size={18} />}
                  onClick={capturePhoto}
                >
                  Capture
                </Button>

                <Button
                  variant="outline"
                  leftIcon={<Upload size={18} />}
                  onClick={openPicker}
                >
                  Upload
                </Button>

                <Button variant="outline" onClick={handleClose}>

                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  leftIcon={<RefreshCw size={18} />}
                  onClick={retakePhoto}
                >
                  Retake
                </Button>

                <Button variant="primary" onClick={usePhoto}>
                  Use Photo
                </Button>
              </>
            )}
          </div>

          {/* hidden input */}
          <input {...inputProps} className="hidden" />
        </div>
      </div>
    </Portal>
  );
};
