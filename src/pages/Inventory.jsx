import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import ConfirmationModal from '../components/ConfirmationModal'; // Ensure this path is correct

const Inventory = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [formData, setFormData] = useState({ name: '', category: 'Snack', costPrice: '' });
  const [editId, setEditId] = useState(null);

  // --- MODAL STATE ---
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  // 1. Fetch Items
  useEffect(() => {
    const loadItems = async () => {
      try {
        const res = await api.get('/items');
        setItems(res.data);
        setLoading(false);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    };
    loadItems();
  }, []);

  // 2. Handle Edit Click
  const handleEditClick = (item) => {
    setEditId(item._id);
    setFormData({
      name: item.name,
      category: item.category,
      costPrice: item.costPrice,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 3. Handle Cancel Edit
  const handleCancelEdit = () => {
    setEditId(null);
    setFormData({ name: '', category: 'Snack', costPrice: '' });
  };

  // 4. Handle Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    const loadingToast = toast.loading('Saving...');

    try {
      const payload = { ...formData, costPrice: Number(formData.costPrice) };

      if (editId) {
        // Update
        const res = await api.patch(`/items/${editId}`, payload);
        setItems(items.map((item) => (item._id === editId ? res.data : item)));
        toast.success('Item updated successfully!', { id: loadingToast });
      } else {
        // Create
        const res = await api.post('/items', payload);
        setItems([res.data, ...items]);
        toast.success('Item added to warehouse!', { id: loadingToast });
      }
      handleCancelEdit();
    } catch (error) {
      console.error(error);
      toast.error('Operation failed', { id: loadingToast });
    }
  };

  // --- 5. NEW DELETE LOGIC ---

  // Step A: User clicks the Trash Icon -> Open Modal
  const handleDeleteClick = (id) => {
    setItemToDelete(id); // Store ID in state
    setIsDeleteModalOpen(true); // Show the popup
  };

  // Step B: User clicks "Yes" in Modal -> Actually Delete
  const confirmDelete = async () => {
    if (!itemToDelete) return;

    // Toast Loading for Delete
    const deleteToast = toast.loading('Deleting item...');

    try {
      await api.delete(`/items/${itemToDelete}`);
      setItems(items.filter((item) => item._id !== itemToDelete));

      toast.success('Item deleted successfully', { id: deleteToast });

      // Close Modal & Reset
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete item', { id: deleteToast });
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 relative bg-[#F8F8F8] min-h-screen">
      {/* --- MODAL COMPONENT --- */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Item?"
        message="Are you sure you want to remove this item from your warehouse? This action cannot be undone."
      />

      <div className="mb-6 md:mb-10 text-center">
        <div className="flex items-center justify-center gap-4">
          <div className="w-1.5 h-10 bg-[#FEAF00] rounded-full hidden md:block"></div>
          <h1 className="text-3xl md:text-4xl font-black text-slate-800 uppercase tracking-tighter">
            Warehouse Inventory
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-10">
        {/* LEFT: FORM */}
        <div className="lg:col-span-1 h-fit lg:sticky lg:top-24 order-1">
          <div
            className={`p-6 rounded-xl shadow-sm border transition-all relative overflow-hidden ${
              editId ? 'bg-white border-[#FEAF00]' : 'bg-white border-slate-100'
            }`}
          >
            {/* Vertical Accent Bar */}
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#FEAF00]"></div>

            <h2 className="font-black text-lg mb-6 flex justify-between items-center text-slate-800 uppercase tracking-tight">
              {editId ? '✏️ Update Item' : '➕ Add New Item'}
              {editId && (
                <button
                  onClick={handleCancelEdit}
                  className="text-[10px] font-black uppercase text-[#FEAF00] hover:text-[#e59d00] underline tracking-widest"
                >
                  Cancel
                </button>
              )}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">
                  Item Name
                </label>
                <input
                  className="w-full bg-[#F8F8F8] border border-slate-200 rounded-lg p-3 text-sm font-medium focus:ring-2 focus:ring-[#FEAF00] outline-none transition-all uppercase placeholder:text-slate-300"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Lays Masala"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">
                    Category
                  </label>
                  <select
                    className="w-full bg-[#F8F8F8] border border-slate-200 rounded-lg p-3 text-sm font-black uppercase tracking-wider focus:ring-2 focus:ring-[#FEAF00] outline-none"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option>Snack</option>
                    <option>Beauty</option>
                    <option>Toy</option>
                    <option>Gadget</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">
                    Cost
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">
                      RS.
                    </span>
                    <input
                      type="number"
                      className="w-full bg-[#F8F8F8] border border-slate-200 rounded-lg p-3 pl-10 text-sm font-black focus:ring-2 focus:ring-[#FEAF00] outline-none"
                      value={formData.costPrice}
                      onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                      placeholder="0"
                      required
                    />
                  </div>
                </div>
              </div>

              <button className="w-full font-black py-4 rounded-xl transition-all shadow-md shadow-[#FEAF00]/20 text-white uppercase tracking-widest text-xs bg-[#FEAF00] hover:bg-[#e59d00] active:scale-95">
                {editId ? 'Save Changes' : 'Add to Warehouse'}
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT: LIST */}
        <div className="lg:col-span-2 order-2">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-1.5 h-6 bg-[#FEAF00] rounded-full"></div>
            <h2 className="font-black text-lg text-slate-800 uppercase tracking-tight">
              Stock List{' '}
              <span className="font-medium text-slate-400 text-sm ml-2">({items.length})</span>
            </h2>
          </div>

          {loading ? (
            <div className="text-center py-20 text-slate-400 uppercase font-black tracking-widest text-xs">
              Loading inventory...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {items.map((item) => (
                <div
                  key={item._id}
                  className={`p-5 rounded-xl shadow-sm border flex justify-between items-center transition-all duration-300 ${
                    editId === item._id
                      ? 'bg-white border-[#FEAF00] ring-4 ring-[#FEAF00]/10'
                      : 'bg-white border-slate-100 hover:border-[#FEAF00]/30 hover:shadow-xl'
                  }`}
                >
                  <div className="flex items-center gap-4 overflow-hidden">
                    <div className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center text-xl bg-[#F8F8F8] border border-slate-100">
                      {item.category === 'Snack' ? '🍟' : '📦'}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-black text-slate-800 truncate uppercase tracking-tight">
                        {item.name}
                      </h3>
                      <p className="text-xs font-black text-[#FEAF00] uppercase">
                        <span className="text-[10px] text-slate-300 mr-0.5 font-medium">Rs.</span>{' '}
                        {item.costPrice}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 flex-shrink-0 ml-4">
                    <button
                      onClick={() => handleEditClick(item)}
                      className="p-2.5 text-slate-300 hover:text-[#FEAF00] hover:bg-[#FEAF00]/5 rounded-lg transition-colors border border-transparent hover:border-[#FEAF00]/20"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.5"
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                    </button>

                    <button
                      onClick={() => handleDeleteClick(item._id)}
                      className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.5"
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {items.length === 0 && !loading && (
            <div className="p-12 text-center border-2 border-dashed border-[#FEAF00]/20 rounded-xl text-slate-400 font-black uppercase tracking-widest text-xs bg-white">
              No items in stock. Add one above!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Inventory;
