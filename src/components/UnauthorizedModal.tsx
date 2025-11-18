import React from "react";

interface UnauthorizedModalProps {
  open: boolean;
  onLogin: () => void;
}

const UnauthorizedModal: React.FC<UnauthorizedModalProps> = ({ open, onLogin }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-sm w-full text-center">
        <h2 className="text-xl font-bold mb-4 text-red-600">Unauthorized Access</h2>
        <p className="mb-6">Your session has expired or you are not authorized. Please login again to continue.</p>
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          onClick={onLogin}
          >
          Login
        </button>
      </div>
    </div>
  );
};

export default UnauthorizedModal;
