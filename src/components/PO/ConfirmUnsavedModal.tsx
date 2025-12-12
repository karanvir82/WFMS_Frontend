const ConfirmModal = ({
  open,
  onConfirm,
  onCancel,
  message,
}: {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  message: string;
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white rounded-lg shadow-lg p-6 w-90">
        <h2 className="text-xl text-black font-medium">Unsaved Changes</h2>
        <p className="mb-4 mt-3 text-gray-900 text-base">{message}</p>

        <div className="flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-9 py-1 rounded bg-gray-200 text-gray-700"
          >
            No
          </button>

          <button
            onClick={onConfirm}
            className="px-9 py-1 rounded bg-red-600 text-white"
          >
            Yes
          </button>
        </div>
      </div>
    </div>
  );
};
export default ConfirmModal;