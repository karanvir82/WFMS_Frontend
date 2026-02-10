import React from "react";

interface MapInfoCardProps {
    title: string;
    subtitle?: string;
    time?: string;
    timeLabel?: string;
    locationText?: string;
    locationLabel?: string;
    onClose: () => void;
}

const MapInfoCard: React.FC<MapInfoCardProps> = ({
    title,
    subtitle,
    time,
    timeLabel = "Start time",
    locationText,
    locationLabel = "Location",
    onClose,
}) => {
    return (
        <div className="bg-white rounded-lg shadow-lg border w-64 p-3 text-sm">

            <div className="flex justify-between items-start">
                {locationText && (
                    <div className="text-sm text-[#333333] mb-1">
                        <span className="font-semibold">{locationLabel}: </span>    {locationText}
                    </div>
                )}
                <button
                    onClick={onClose}
                    className="text-gray-800 hover:text-gray-900"
                >
                    ✕
                </button>
            </div>

            <div className="font-semibold text-gray-800">{title}</div>

            {time && (
                <div className="text-xs text-blue-600 mt-2 font-medium">
                    {timeLabel}: {time}
                </div>
            )}
        </div>
    );
};

export default MapInfoCard;
