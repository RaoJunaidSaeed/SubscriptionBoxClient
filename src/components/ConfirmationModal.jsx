// src/components/ConfirmationModal.jsx
const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 transition-opacity">
      {/* Modal Box: Sharper corners and cleaner shadow to match Figma */}
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm border border-slate-200 transform transition-all scale-100 overflow-hidden">
        {/* Visual Accent: Gold top-bar like the Figma dashboard accents */}
        <div className="h-1.5 w-full bg-[#FEAF00]"></div>

        {/* Content */}
        <div className="p-8 text-center">
          {/* Warning Icon: Swapped for a gold-themed warning or keep red for danger */}
          <div className="mx-auto flex items-center justify-center h-14 w-14 rounded-full bg-[#FEAF00]/10 mb-5">
            <svg
              className="h-7 w-7 text-[#FEAF00]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>

          {/* Header: Following the "CRUD OPERATIONS" font style */}
          <h3 className="text-xl font-black text-slate-800 mb-2 uppercase tracking-tight">
            {title}
          </h3>
          <p className="text-sm font-medium text-slate-500 mb-8 leading-relaxed">{message}</p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={onClose}
              className="order-2 sm:order-1 flex-1 px-4 py-3 bg-[#F8F8F8] text-slate-500 font-black text-[10px] uppercase tracking-widest rounded-lg hover:bg-slate-200 transition-colors border border-slate-200"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="order-1 sm:order-2 flex-1 px-4 py-3 bg-[#FEAF00] text-white font-black text-[10px] uppercase tracking-widest rounded-lg hover:bg-[#E59E00] shadow-lg shadow-[#FEAF00]/20 transition-all active:scale-95"
            >
              Confirm Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
