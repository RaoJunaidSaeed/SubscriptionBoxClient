const BoxCard = ({ box, isAdmin, onAddToCart, onDelete, onPatchStatus, onEdit }) => {
  return (
    <div className="group bg-white rounded-xl p-6 shadow-sm hover:shadow-xl border border-slate-100 hover:border-[#FEAF00]/30 transition-all duration-300 transform hover:-translate-y-1 relative flex flex-col h-full">
      {/* --- HEADER: STATUS & PRICE --- */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex flex-col gap-2">
          <span
            className={`self-start text-[10px] tracking-wider uppercase font-black px-2.5 py-1 rounded border ${
              box.status === 'Active'
                ? 'bg-[#FEAF00]/10 text-[#FEAF00] border-[#FEAF00]/20'
                : box.status === 'Shipped'
                ? 'bg-slate-100 text-slate-600 border-slate-200'
                : 'bg-amber-50 text-amber-600 border-amber-100'
            }`}
          >
            {box.status}
          </span>
          <h4 className="font-black text-lg text-slate-800 leading-tight uppercase tracking-tight">
            {box.themeName}
          </h4>
        </div>
        <div className="text-right">
          <h4 className="text-xl font-black text-slate-900">
            <span className="text-sm font-medium text-slate-400 mr-1">Rs.</span>
            {box.price}
          </h4>
        </div>
      </div>

      {/* --- CONTENT: ITEM PILLS --- */}
      <div className="flex-1 mb-6">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
          Inside Box
        </p>
        <div className="flex flex-wrap gap-2">
          {box.items && box.items.length > 0 ? (
            box.items.map((item, idx) => (
              <span
                key={idx}
                className="inline-flex items-center px-2.5 py-1 rounded text-[11px] font-bold bg-[#F8F8F8] text-slate-600 border border-slate-200 uppercase"
              >
                {item.name}
              </span>
            ))
          ) : (
            <span className="text-xs text-slate-300 italic font-medium">Empty box</span>
          )}
        </div>
      </div>

      {/* --- FOOTER: ACTIONS (DETERMINED BY ROLE) --- */}
      <div className="pt-4 border-t border-slate-100 mt-auto">
        {isAdmin ? (
          /* --- ADMIN VIEW: CRUD CONTROLS --- */
          <div className="flex items-center gap-3">
            {box.status !== 'Shipped' ? (
              <button
                onClick={() =>
                  onPatchStatus(box._id, box.status === 'Planning' ? 'Active' : 'Shipped')
                }
                className="flex-1 text-xs font-black uppercase tracking-widest py-3 rounded-lg bg-[#FEAF00] hover:bg-[#E59E00] text-white transition-all shadow-md shadow-[#FEAF00]/20 flex items-center justify-center gap-2"
              >
                {box.status === 'Planning' ? '🚀 Launch' : '📦 Ship'}
              </button>
            ) : (
              <div className="flex-1 text-center text-[10px] font-black uppercase tracking-widest text-slate-400 py-3 bg-[#F8F8F8] rounded-lg border border-slate-200">
                Completed
              </div>
            )}

            {/* Admin Edit Icon */}
            <button
              onClick={() => onEdit(box)}
              className="p-2.5 text-slate-400 hover:text-[#FEAF00] hover:bg-[#FEAF00]/5 rounded-lg transition-colors border border-transparent hover:border-[#FEAF00]/20"
              title="Edit Box"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                  d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                />
              </svg>
            </button>

            {/* Admin Delete Icon */}
            <button
              onClick={() => onDelete(box._id)}
              className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
              title="Delete Box"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        ) : (
          /* --- USER VIEW: ADD TO CART --- */
          <button
            onClick={onAddToCart}
            className="w-full py-3 bg-[#FEAF00] hover:bg-[#E59E00] text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-md shadow-[#FEAF00]/20 flex items-center justify-center gap-2 active:scale-95 group-hover:scale-[1.02]"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            Add to Cart
          </button>
        )}
      </div>
    </div>
  );
};

export default BoxCard;
