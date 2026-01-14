import { useState, useEffect } from 'react';
import toast from 'react-hot-toast'; // <--- 1. Import Toast

const BoxForm = ({ items, onSubmit, initialData, onCancel }) => {
  const [formData, setFormData] = useState({
    themeName: '',
    price: '',
    items: [], // Array of IDs
  });

  // Populate form if editing
  useEffect(() => {
    if (initialData) {
      setFormData({
        themeName: initialData.themeName,
        price: initialData.price,
        items: initialData.items.map((i) => i._id),
      });
    } else {
      setFormData({ themeName: '', price: '', items: [] });
    }
  }, [initialData]);

  const toggleItem = (id) => {
    const currentItems = formData.items;
    if (currentItems.includes(id)) {
      setFormData({ ...formData, items: currentItems.filter((i) => i !== id) });
    } else {
      setFormData({ ...formData, items: [...currentItems, id] });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // --- 2. VALIDATION TOASTS ---

    // Rule: Box cannot be empty
    if (formData.items.length === 0) {
      toast.error('Please select at least one item!', {
        icon: '📦', // Custom icon for better UX
      });
      return; // Stop here, don't submit
    }

    // Rule: Price cannot be negative
    if (formData.price && Number(formData.price) < 0) {
      toast.error('Price cannot be negative!');
      return;
    }

    // --- END VALIDATION ---

    const payload = {
      ...formData,
      price: formData.price ? Number(formData.price) : 0,
    };

    // Pass data to Parent (Parent handles the API success toast)
    onSubmit(payload);

    // Reset only if not editing
    if (!initialData) {
      setFormData({ themeName: '', price: '', items: [] });
    }
  };

  return (
    <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-slate-100 lg:sticky lg:top-24">
      <h2 className="text-xl font-black text-slate-800 mb-6 flex justify-between items-center uppercase tracking-tight">
        <div className="flex items-center gap-3">
          <div className="w-1 h-6 bg-[#FEAF00] rounded-full"></div>
          {initialData ? 'Edit Box' : 'Create New Box'}
        </div>
        {initialData && (
          <button
            onClick={onCancel}
            className="md:hidden text-xs text-slate-400 underline font-bold uppercase"
          >
            Cancel
          </button>
        )}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Input Group */}
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">
              Theme Name
            </label>
            <input
              className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-[#FEAF00] focus:border-[#FEAF00] outline-none transition-all bg-[#F8F8F8]"
              value={formData.themeName}
              onChange={(e) => setFormData({ ...formData, themeName: e.target.value })}
              placeholder="e.g. Ramadan Special"
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">
              Manual Price <span className="text-slate-300 font-medium">(Optional)</span>
            </label>
            <input
              type="number"
              className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-[#FEAF00] focus:border-[#FEAF00] transition-all bg-[#F8F8F8]"
              placeholder="Leave empty for auto-calc"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            />
          </div>
        </div>

        {/* Item Selector */}
        <div>
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">
            Select Items <span className="text-[#FEAF00]">({formData.items.length})</span>
          </label>

          <div className="h-48 md:h-64 overflow-y-auto border border-slate-100 rounded-lg p-2 space-y-1 bg-[#F8F8F8] custom-scrollbar">
            {items.length === 0 ? (
              <p className="text-xs text-center text-slate-400 py-4 font-bold uppercase">
                No items in warehouse.
              </p>
            ) : (
              items.map((item) => (
                <div
                  key={item._id}
                  onClick={() => toggleItem(item._id)}
                  className={`p-2.5 rounded text-xs cursor-pointer flex justify-between items-center transition-all ${
                    formData.items.includes(item._id)
                      ? 'bg-[#FEAF00] text-white font-bold shadow-sm'
                      : 'bg-white border border-slate-100 text-slate-600 hover:border-[#FEAF00]/50'
                  }`}
                >
                  <span className="truncate mr-2 uppercase tracking-wide">{item.name}</span>
                  <span
                    className={`text-[10px] font-black ${
                      formData.items.includes(item._id) ? 'text-white' : 'text-slate-400'
                    }`}
                  >
                    RS. {item.costPrice}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col gap-2 pt-2">
          <button
            type="submit"
            className="w-full bg-[#FEAF00] text-white font-black py-4 rounded-xl hover:bg-[#E59E00] transition-all shadow-md shadow-[#FEAF00]/20 active:scale-95 uppercase tracking-widest text-xs"
          >
            {initialData ? 'Update Box Details' : 'Save New Box'}
          </button>

          {initialData && (
            <button
              type="button"
              onClick={onCancel}
              className="w-full bg-white text-slate-400 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 font-black text-[10px] uppercase tracking-widest transition-colors"
            >
              Discard Changes
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default BoxForm;
