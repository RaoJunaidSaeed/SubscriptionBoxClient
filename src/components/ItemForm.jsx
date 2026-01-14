import { useState } from 'react';

const ItemForm = ({ onAdd }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Snack');
  const [price, setPrice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd({ name, category, costPrice: Number(price) });
    setName('');
    setPrice(''); // Reset form
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mb-8 relative overflow-hidden"
    >
      {/* Figma Signature Accent Line */}
      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#FEAF00]"></div>

      <h3 className="font-black text-slate-800 mb-5 uppercase tracking-tight flex items-center gap-2">
        <span className="text-xl">🏭</span> Add Warehouse Inventory
      </h3>

      <div className="flex flex-col md:flex-row gap-3">
        {/* Item Name Input */}
        <input
          className="flex-1 bg-[#F8F8F8] border border-slate-200 p-3 rounded-lg text-sm font-medium focus:ring-2 focus:ring-[#FEAF00] focus:border-[#FEAF00] outline-none transition-all placeholder:text-slate-400"
          placeholder="ITEM NAME (E.G. CHIPS)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        {/* Category Selector */}
        <select
          className="bg-[#F8F8F8] border border-slate-200 p-3 rounded-lg text-sm font-black uppercase tracking-wider focus:ring-2 focus:ring-[#FEAF00] outline-none cursor-pointer text-slate-700"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>Snack</option>
          <option>Gadget</option>
          <option>Beauty</option>
          <option>Toy</option>
        </select>

        {/* Price Input */}
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">
            RS.
          </span>
          <input
            className="w-full md:w-32 bg-[#F8F8F8] border border-slate-200 p-3 pl-10 rounded-lg text-sm font-black focus:ring-2 focus:ring-[#FEAF00] outline-none transition-all"
            type="number"
            placeholder="COST"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>

        {/* Submit Button - Now Gold */}
        <button className="bg-[#FEAF00] text-white px-6 py-3 rounded-lg hover:bg-[#E59E00] font-black text-xl shadow-md shadow-[#FEAF00]/20 transition-all active:scale-95 flex items-center justify-center">
          +
        </button>
      </div>
    </form>
  );
};

export default ItemForm;
