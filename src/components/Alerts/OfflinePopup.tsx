// components/OfflinePopup.tsx
"use client";

import { useEffect, useState } from "react";

const OfflinePopup: React.FC = () => {
    const [isOnline, setIsOnline] = useState<boolean>(true);

    // Check internet status
    useEffect(() => {
        setIsOnline(navigator.onLine);

        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        // Periodic check
        const interval = setInterval(() => {
            setIsOnline(navigator.onLine);
        }, 5000);

        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
            clearInterval(interval);
        };
    }, []);

    if (isOnline) return null;

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 animate-fade-in">
            <div
                className="relative bg-white p-6 rounded-lg shadow-xl max-w-sm text-center"
                role="alert"
                aria-live="assertive"
            >
                <button
                    onClick={() => setIsOnline(true)}
                    className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
                    aria-label="Close"
                >
                    ✕
                </button>
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                    No Internet Connection
                </h2>
                <p className="text-gray-600 mb-4">
                    Please check your internet connection and try again.
                </p>
                <button
                    onClick={() => setIsOnline(navigator.onLine)}
                    className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                >
                    Retry
                </button>
            </div>
        </div>
    );
};

export default OfflinePopup;