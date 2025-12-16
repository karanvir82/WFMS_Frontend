"use client";

import React, { useState, useRef, useEffect, ChangeEvent } from 'react';
import { 
  PlusCircle, 
  MoreHorizontal, 
  ChevronDown, 
  Camera,
  Pencil,
  Upload,
  RefreshCw,
  XCircle
} from 'lucide-react';

type LeaveType = 'sick' | 'casual';
type DayType = 'full' | 'firsthalf' | 'secondhalf';

export default function ApplyLeavePage() {
  const [leaveType, setLeaveType] = useState<LeaveType>('sick');
  const [dayType, setDayType] = useState<DayType>('full');
  
  // Date State
  const today = new Date().toISOString().split('T')[0];
  const [fromDate, setFromDate] = useState<string>(today);
  const [toDate, setToDate] = useState<string>('');

  // File Upload State
  const [attachmentName, setAttachmentName] = useState<string>('');
  
  // Camera & Receipt State
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string>('');
  
  // Refs with specific HTML types
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const receiptInputRef = useRef<HTMLInputElement>(null); // Fallback for file upload if needed
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // --- Handlers ---

  const handleFromDateChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newFromDate = e.target.value;
    setFromDate(newFromDate);
    // If To date is before the new From date, reset it
    if (toDate && toDate < newFromDate) {
      setToDate('');
    }
  };

  // Attachment (File Upload) Logic
  const handleAttachmentClick = () => {
    if (attachmentInputRef.current) {
      attachmentInputRef.current.click();
    }
  };

  const handleAttachmentChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAttachmentName(e.target.files[0].name);
    }
  };

  // --- Camera Logic ---

  const startCamera = async () => {
    setCameraError('');
    setReceiptPreview(null); // Clear previous image
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } // Prefer back camera
      });
      setIsCameraOpen(true);
      
      // Wait for React to render the video element before attaching stream
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      }, 100);
    } catch (err) {
      console.error("Camera Error:", err);
      setCameraError('Access denied');
      setIsCameraOpen(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent bubbling
    
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Ensure video has dimensions
      if (video.videoWidth === 0 || video.videoHeight === 0) {
        return; // Video not ready yet
      }

      // Set canvas size to match video stream
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Draw the video frame to the canvas
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Convert to data URL (Base64 string)
        const photoUrl = canvas.toDataURL('image/png');
        
        // Update state to show the image
        setReceiptPreview(photoUrl);
        
        // Stop the camera immediately after capture
        stopCamera();
      }
    }
  };

  const handleRetake = (e: React.MouseEvent) => {
    e.stopPropagation();
    setReceiptPreview(null);
    startCamera();
  };

  const handleCancelCamera = (e: React.MouseEvent) => {
    e.stopPropagation();
    stopCamera();
  };

  return (
    <div>
      {/* Hidden Canvas for capturing photo */}
      <canvas ref={canvasRef} className="hidden"></canvas>

      {/* Form Content Wrapper */}
      <div className="flex-1">
        {/* Page Title & Actions */}
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-xl font-semibold flex items-center gap-2 text-gray-800">
              Apply for leave <ChevronDown size={20} />
            </h2>
            <p className="text-sm text-gray-500 mt-1">You have 12 casual leaves in your account.</p>
          </div>
          <div className="flex gap-2">
            <button className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded text-sm font-medium flex items-center gap-2 transition-colors">
              Mark Attendance
              <PlusCircle size={16} className="fill-white text-amber-500" />
            </button>
            <button className="border border-gray-200 p-2 rounded hover:bg-gray-50 text-gray-500">
              <MoreHorizontal size={20} />
            </button>
          </div>
        </div>

        {/* Form */}
        <div className="space-y-6 w-full max-w-2xl bg-white p-2">
          
          {/* Radio Groups */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-22">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wider">Leave Type</label>
              <div className="flex gap-6 text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${leaveType === 'sick' ? 'border-blue-900' : 'border-gray-300'}`}>
                    {leaveType === 'sick' && <div className="w-3 h-3 bg-blue-900 rounded-full"></div>}
                  </div>
                  <input type="radio" name="leaveType" className="hidden" onClick={() => setLeaveType('sick')} />
                  <span className="text-gray-600">Sick Leave</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${leaveType === 'casual' ? 'border-blue-900' : 'border-gray-300'}`}>
                    {leaveType === 'casual' && <div className="w-3 h-3 bg-blue-900 rounded-full"></div>}
                  </div>
                  <input type="radio" name="leaveType" className="hidden" onClick={() => setLeaveType('casual')} />
                  <span className="text-gray-600">Casual Leave</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wider">Day Type</label>
              <div className="flex gap-4 text-sm">
                {(['full', 'firsthalf', 'secondhalf'] as DayType[]).map((type) => {
                  // Helper for display label
                  const label = type === 'full' ? 'Full' : type === 'firsthalf' ? 'First Half' : 'Second Half';
                  
                  return (
                    <label key={type} className="flex items-center gap-2 cursor-pointer">
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${dayType === type ? 'border-blue-900' : 'border-gray-300'}`}>
                        {dayType === type && <div className="w-3 h-3 bg-blue-900 rounded-full"></div>}
                      </div>
                      <input type="radio" name="dayType" className="hidden" onClick={() => setDayType(type)} />
                      <span className="text-gray-600">{label}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-22">
            <div>
              <label className="block text-sm text-gray-700 mb-1">From</label>
              <input 
                type="date" 
                min={today}
                value={fromDate}
                onChange={handleFromDateChange}
                className="w-full border border-gray-200 rounded p-2 text-gray-500 focus:outline-none focus:border-blue-500" 
              />
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">To</label>
              <input 
                type="date" 
                min={fromDate}
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full border border-gray-200 rounded p-2 text-gray-500 focus:outline-none focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed" 
                disabled={!fromDate}
              />
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1 uppercase tracking-wider">Reason</label>
            <div className="relative">
              <textarea 
                placeholder="Type here leave reason" 
                className="w-full border border-gray-200 rounded p-3 h-32 resize-none focus:outline-none focus:border-blue-500 placeholder-gray-300"
              ></textarea>
              <Pencil size={16} className="absolute bottom-4 right-4 text-gray-400" />
            </div>
          </div>

          {/* Attachment (Standard File Upload) */}
          <div>
            <input 
              type="file" 
              ref={attachmentInputRef} 
              onChange={handleAttachmentChange} 
              className="hidden" 
            />
            <div 
              onClick={handleAttachmentClick}
              className="flex border border-gray-200 rounded overflow-hidden cursor-pointer hover:border-blue-300 transition-colors group"
            >
              <div className="bg-blue-50 px-4 py-3 text-blue-800 font-medium text-sm min-w-[160px] group-hover:bg-blue-100 transition-colors">
                Attachment(Optional)
              </div>
              <div className={`flex-1 px-4 py-3 text-sm bg-white flex items-center justify-between ${attachmentName ? 'text-gray-800' : 'text-gray-400'}`}>
                <span>{attachmentName || "No file selected"}</span>
                <Upload size={16} className="text-gray-400" />
              </div>
            </div>
          </div>

          {/* Receipt - CAMERA ONLY */}
          <div className="flex justify-center mt-2">
            <div className="text-center">
              
              <div 
                className={`w-32 h-24 border-2 border-dashed rounded flex items-center justify-center cursor-pointer transition-colors mx-auto mb-2 overflow-hidden relative 
                  ${isCameraOpen ? 'border-red-400 bg-black' : 'border-blue-400 bg-blue-50/50 hover:bg-blue-50'}
                  ${receiptPreview ? 'border-solid border-blue-500' : ''}
                `}
                onClick={!isCameraOpen && !receiptPreview ? startCamera : undefined}
              >
                
                {/* 1. View: Image Captured */}
                {receiptPreview && (
                   <div className="relative w-full h-full group">
                     <img 
                       src={receiptPreview} 
                       alt="Receipt" 
                       className="w-full h-full object-cover" 
                     />
                     {/* Overlay to Retake */}
                     <div 
                        className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={handleRetake}
                      >
                       <div className="flex flex-col items-center text-white">
                          <RefreshCw size={20} />
                          <span className="text-[10px] font-bold">Retake</span>
                       </div>
                     </div>
                   </div>
                )}

                {/* 2. View: Live Camera Feed */}
                {isCameraOpen && !receiptPreview && (
                  <div className="relative w-full h-full" onClick={capturePhoto}>
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline 
                      muted 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-1 w-full text-center pointer-events-none">
                      <span className="text-[10px] bg-red-600/80 text-white px-2 py-0.5 rounded-full animate-pulse">
                        Tap to Capture
                      </span>
                    </div>
                  </div>
                )}

                {/* 3. View: Default Camera Icon (Start State) */}
                {!isCameraOpen && !receiptPreview && (
                  <div className="flex flex-col items-center pointer-events-none">
                    <Camera size={32} className="text-blue-600 mb-1" />
                    {cameraError ? (
                      <span className="text-[10px] text-red-500 font-bold">{cameraError}</span>
                    ) : null}
                  </div>
                )}

              </div>
              
              <div className="flex items-center justify-center gap-2">
                <span className="text-gray-800 font-medium">Receipt</span>
                {isCameraOpen && (
                  <button onClick={handleCancelCamera} className="text-xs text-red-500 hover:text-red-700">
                    <XCircle size={14} />
                  </button>
                )}
              </div>

            </div>
          </div>
        </div>
        
      </div>
      
      <div className="bg-[#F3F3F3] border-t border-gray-200 -ml-2 -mb-2">
        <div className="flex justify-end gap-4 p-2">
          <button className="px-6 py-2 border border-gray-300 bg-white text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm transition-colors">
            Cancel
          </button>
          <button className="px-6 py-2 bg-[#1763D0] text-white rounded-lg hover:bg-[#075cd4] font-medium text-sm transition-colors shadow-sm">
            Apply Leave
          </button>
        </div>
      </div>
    </div>
  );
}