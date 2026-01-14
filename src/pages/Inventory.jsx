import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import ConfirmationModal from '../components/ConfirmationModal';

const Inventory = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false); // New state for role check

  // Form State
  const [formData, setFormData] = useState({ name: '', category: 'Snack', costPrice: '' });
  const [editId, setEditId] = useState(null);

  // Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  // 1. Fetch Items and Verify Admin Role
  useEffect(() => {
    const loadInventoryData = async () => {
      try {
        setLoading(true);

        // 1. Fetch Items
        const itemRes = await api.get('/items');
        setItems(itemRes.data);

        // 2. Fetch User Profile to check role
        // Make sure this endpoint matches your actual backend route
        const userRes = await api.get('/auth/me');

        console.log('Current User Role:', userRes.data.role); // Debugging line

        if (userRes.data && userRes.data.role === 'admin') {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      } catch (error) {
        console.error('Auth/Data fetch error:', error);
        toast.error('Could not verify permissions');
      } finally {
        setLoading(false);
      }
    };
    loadInventoryData();
  }, []);

  useEffect(() => {
    const pollItems = async () => {
      try {
        const res = await api.get('/items');
        // Update state only if data has changed (React handles this efficiently)
        setItems(res.data);
      } catch (error) {
        console.error('Polling error:', error);
      }
    };

    // Set the interval
    const intervalId = setInterval(pollItems, 4000); // 4000ms = 4 seconds

    // CLEANUP: Stop polling when the user leaves the page
    return () => clearInterval(intervalId);
  }, []);

  const handleEditClick = (item) => {
    if (!isAdmin) return; // Guard clause
    setEditId(item._id);
    setFormData({
      name: item.name,
      category: item.category,
      costPrice: item.costPrice,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setFormData({ name: '', category: 'Snack', costPrice: '' });
  };

  // Only Admin can call this
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;

    const loadingToast = toast.loading('Saving...');
    try {
      const payload = { ...formData, costPrice: Number(formData.costPrice) };
      if (editId) {
        const res = await api.patch(`/items/${editId}`, payload);
        setItems(items.map((item) => (item._id === editId ? res.data : item)));
        toast.success('Item updated!', { id: loadingToast });
      } else {
        const res = await api.post('/items', payload);
        setItems([res.data, ...items]);
        toast.success('Item added!', { id: loadingToast });
      }
      handleCancelEdit();
    } catch (error) {
      toast.error('Permission denied or failed', { id: loadingToast });
    }
  };

  const handleDeleteClick = (id) => {
    if (!isAdmin) return;
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete || !isAdmin) return;
    const deleteToast = toast.loading('Deleting...');
    try {
      await api.delete(`/items/${itemToDelete}`);
      setItems(items.filter((item) => item._id !== itemToDelete));
      toast.success('Item deleted', { id: deleteToast });
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    } catch (error) {
      toast.error('Delete failed', { id: deleteToast });
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 bg-[#F8F8F8] min-h-screen">
      {isAdmin && (
        <ConfirmationModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          title="Delete Item?"
          message="Are you sure you want to remove this item? This action cannot be undone."
        />
      )}

      <div className="mb-10 text-center">
        <h1 className="text-3xl md:text-4xl font-black text-slate-800 uppercase tracking-tighter">
          Warehouse <span className="text-[#FEAF00]">Inventory</span>
        </h1>
        <p className="text-slate-400 text-xs font-bold uppercase mt-2 tracking-widest">
          {isAdmin ? 'System Management Access' : 'View global availability'}
        </p>
      </div>

      <div className={`grid grid-cols-1 ${isAdmin ? 'lg:grid-cols-3' : 'grid-cols-1'} gap-8`}>
        {/* LEFT: FORM (ONLY RENDERED FOR ADMIN) */}
        {isAdmin && (
          <div className="lg:col-span-1 h-fit lg:sticky lg:top-24 order-1">
            <div className="p-6 rounded-xl shadow-sm border bg-white border-slate-100 relative overflow-hidden transition-all">
              <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#FEAF00]"></div>
              <h2 className="font-black text-lg mb-6 text-slate-800 uppercase tracking-tight flex justify-between">
                {editId ? '✏️ Update' : '➕ Add Item'}
                {editId && (
                  <button
                    onClick={handleCancelEdit}
                    className="text-[10px] text-[#FEAF00] uppercase underline"
                  >
                    Cancel
                  </button>
                )}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-5">
                <input
                  className="w-full bg-[#F8F8F8] border border-slate-200 rounded-lg p-3 text-sm font-medium focus:ring-2 focus:ring-[#FEAF00] outline-none transition-all uppercase"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Item Name"
                  required
                />
                <div className="grid grid-cols-2 gap-4">
                  <select
                    className="w-full bg-[#F8F8F8] border border-slate-200 rounded-lg p-3 text-sm font-black uppercase tracking-wider"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option>Snack</option>
                    <option>Beauty</option>
                    <option>Toy</option>
                    <option>Gadget</option>
                  </select>
                  <input
                    type="number"
                    className="w-full bg-[#F8F8F8] border border-slate-200 rounded-lg p-3 text-sm font-black"
                    value={formData.costPrice}
                    onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                    placeholder="RS."
                    required
                  />
                </div>
                <button className="w-full font-black py-4 rounded-xl shadow-md text-white uppercase tracking-widest text-xs bg-[#FEAF00] hover:bg-[#e59d00] transition-all active:scale-95">
                  {editId ? 'Update Stock' : 'Add to Stock'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* RIGHT: LIST (ADAPTIVE WIDTH) */}
        <div className={`${isAdmin ? 'lg:col-span-2' : 'max-w-5xl mx-auto w-full'} order-2`}>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-1.5 h-6 bg-[#FEAF00] rounded-full"></div>
            <h2 className="font-black text-lg text-slate-800 uppercase tracking-tight">
              Stock Overview <span className="text-slate-400 text-sm ml-2">({items.length})</span>
            </h2>
          </div>

          {loading ? (
            <div className="text-center py-20 text-slate-400 font-black tracking-widest text-xs">
              Loading Catalog...
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 ${isAdmin ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-4`}
            >
              {items.map((item) => (
                <div
                  key={item._id}
                  className="p-5 rounded-xl bg-white border border-slate-100 flex justify-between items-center hover:shadow-lg transition-all"
                >
                  <div className="flex items-center gap-4 overflow-hidden">
                    <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-[#F8F8F8] flex items-center justify-center text-xl">
                      {item.category === 'Snack' ? '🍟' : '📦'}
                    </div>
                    <div>
                      <h3 className="font-black text-slate-800 uppercase tracking-tight text-sm truncate">
                        {item.name}
                      </h3>
                      <p className="text-xs font-black text-[#FEAF00] uppercase">
                        RS. {item.costPrice}
                      </p>
                    </div>
                  </div>

                  {/* ADMIN-ONLY BUTTONS */}
                  {isAdmin && (
                    <div className="flex gap-1 ml-4">
                      <button
                        onClick={() => handleEditClick(item)}
                        className="p-2 text-slate-300 hover:text-[#FEAF00] transition-colors"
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
                        className="p-2 text-slate-300 hover:text-red-500 transition-colors"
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
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Inventory;
