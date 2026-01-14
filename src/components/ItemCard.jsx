const ItemCard = ({ item, onDelete }) => {
  return (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 flex justify-between items-center group hover:shadow-xl hover:border-[#FEAF00]/20 transition-all duration-300 relative overflow-hidden">
      {/* Figma Vertical Accent Line */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#FEAF00] transform -translate-x-full group-hover:translate-x-0 transition-transform"></div>

      <div className="flex flex-col gap-1">
        <span className="self-start text-[10px] font-black uppercase tracking-widest bg-[#FEAF00]/10 text-[#FEAF00] px-2.5 py-1 rounded">
          {item.category}
        </span>
        <h3 className="font-black text-slate-800 mt-1 uppercase tracking-tight">{item.name}</h3>
        <p className="text-[#FEAF00] font-black text-sm">
          <span className="text-[10px] text-slate-400 mr-0.5">RS.</span> {item.costPrice}
        </p>
      </div>

      <button
        onClick={() => onDelete(item._id)}
        className="bg-[#F8F8F8] hover:bg-red-50 text-slate-300 hover:text-red-500 p-2.5 rounded-lg transition-all duration-200 border border-transparent hover:border-red-100"
        title="Delete Item"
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
  );
};

export default ItemCard;
