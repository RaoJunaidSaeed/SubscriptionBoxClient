import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import BoxCard from '../components/BoxCard';
import BoxForm from '../components/BoxForm';
import ConfirmationModal from '../components/ConfirmationModal';

const Boxes = () => {
  const [boxes, setBoxes] = useState([]);
  const [items, setItems] = useState([]);
  const [editingBox, setEditingBox] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // --- MODAL STATE ---
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [boxToDelete, setBoxToDelete] = useState(null);

  // 1. Consolidated Data Fetcher
  // This can be called manually (after admin actions) or by the poller
  const fetchData = async (isInitial = false) => {
    if (isInitial) setLoading(true);
    try {
      const [boxRes, itemRes] = await Promise.all([api.get('/boxes'), api.get('/items')]);
      setBoxes(boxRes.data);
      setItems(itemRes.data);
    } catch (err) {
      console.error('Fetch error:', err);
      if (isInitial) toast.error('Failed to sync with server');
    } finally {
      if (isInitial) setLoading(false);
    }
  };

  // 2. Initial Setup: Check Role and Load Data once
  useEffect(() => {
    const setup = async () => {
      try {
        const userRes = await api.get('/auth/me');
        if (userRes.data?.role === 'admin') setIsAdmin(true);
      } catch (err) {
        console.log('User not logged in or not admin');
      }
      await fetchData(true);
    };
    setup();
  }, []);

  // 3. Background Polling (Every 4 seconds)
  useEffect(() => {
    // Stop polling if the admin is currently editing to prevent form reset
    if (editingBox) return;

    const intervalId = setInterval(() => {
      fetchData(false); // Silent update (no loading spinner)
    }, 4000);

    return () => clearInterval(intervalId);
  }, [editingBox]);

  // --- HANDLERS ---

  const handleCreateOrUpdate = async (formData) => {
    if (!isAdmin) return;
    const loadingToast = toast.loading(editingBox ? 'Updating Box...' : 'Creating Box...');

    try {
      if (editingBox) {
        await api.put(`/boxes/${editingBox._id}`, formData);
        toast.success('Box updated!', { id: loadingToast });
        setEditingBox(null);
      } else {
        await api.post('/boxes', formData);
        toast.success('New box created!', { id: loadingToast });
      }
      fetchData(false); // Refresh list immediately
    } catch (err) {
      toast.error('Operation failed.', { id: loadingToast });
    }
  };

  const handleDeleteClick = (id) => {
    if (!isAdmin) return;
    setBoxToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!boxToDelete || !isAdmin) return;
    const loadingToast = toast.loading('Deleting...');
    try {
      await api.delete(`/boxes/${boxToDelete}`);
      setBoxes((prev) => prev.filter((b) => b._id !== boxToDelete));
      toast.success('Box removed', { id: loadingToast });
      setIsDeleteModalOpen(false);
      setBoxToDelete(null);
    } catch (err) {
      toast.error('Failed to delete', { id: loadingToast });
    }
  };

  const handleStatusChange = async (id, currentStatus) => {
    if (!isAdmin) return;
    const nextStatus = currentStatus === 'Active' ? 'Shipped' : 'Active';
    const loadingToast = toast.loading(`Marking as ${nextStatus}...`);
    try {
      await api.patch(`/boxes/${id}`, { status: nextStatus });
      toast.success(`Status updated!`, { id: loadingToast });
      fetchData(false);
    } catch (err) {
      toast.error('Failed to update status', { id: loadingToast });
    }
  };

  const addToCart = (box) => {
    // 1. Get existing cart
    const cart = JSON.parse(localStorage.getItem('cart')) || [];

    // 2. Check if box is already in cart
    const exists = cart.find((item) => item._id === box._id);
    if (exists) {
      toast.error('This box is already in your cart!');
      return;
    }

    // 3. Add new box and save
    const newCart = [...cart, { ...box, cartId: Date.now() }];
    localStorage.setItem('cart', JSON.stringify(newCart));

    // 4. Notify Navbar to update count
    window.dispatchEvent(new Event('cartUpdated'));

    toast.success(`${box.themeName} added to cart!`, {
      icon: '🛒',
      style: { borderRadius: '10px', background: '#333', color: '#fff' },
    });
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 relative bg-[#F8F8F8] min-h-screen">
      {isAdmin && (
        <ConfirmationModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          title="Delete Box?"
          message="Are you sure you want to remove this subscription box? This action cannot be undone."
        />
      )}

      <div className="mb-10 text-center">
        <h1 className="text-3xl md:text-4xl font-black text-slate-800 uppercase tracking-tighter">
          Subscription <span className="text-[#FEAF00]">Catalog</span>
        </h1>
        <p className="text-slate-400 text-xs font-bold uppercase mt-2 tracking-widest">
          {isAdmin ? 'Administrative Management Mode' : 'Available curated collections'}
        </p>
      </div>

      <div className={`grid grid-cols-1 ${isAdmin ? 'lg:grid-cols-3' : 'grid-cols-1'} gap-10`}>
        {/* LEFT COLUMN: FORM (ONLY VISIBLE TO ADMIN) */}
        {isAdmin && (
          <div className="lg:col-span-1 h-fit lg:sticky lg:top-24">
            <BoxForm
              items={items}
              onSubmit={handleCreateOrUpdate}
              initialData={editingBox}
              onCancel={() => {
                setEditingBox(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        )}

        {/* RIGHT COLUMN: LIST */}
        <div className={isAdmin ? 'lg:col-span-2' : 'max-w-5xl mx-auto w-full'}>
          <div className="flex justify-between items-center mb-6 px-1">
            <div className="flex items-center gap-4">
              <div className="w-1.5 h-8 bg-[#FEAF00] rounded-full"></div>
              <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">
                Live Market
              </h2>
            </div>
            <span className="text-sm font-bold text-[#FEAF00] bg-[#FEAF00]/10 px-3 py-1 rounded-full">
              {boxes.length} Boxes
            </span>
          </div>

          {loading ? (
            <div className="text-center py-20 font-black text-slate-300 uppercase tracking-widest text-xs">
              Loading Catalog...
            </div>
          ) : boxes.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-100">
              <p className="text-slate-300 font-bold uppercase text-xs tracking-widest">
                No boxes available right now.
              </p>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 ${
                isAdmin ? 'md:grid-cols-1 xl:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'
              } gap-6`}
            >
              {boxes.map((box) => (
                <BoxCard
                  key={box._id}
                  box={box}
                  isAdmin={isAdmin} // Pass isAdmin to BoxCard to hide buttons inside
                  onDelete={handleDeleteClick}
                  onAddToCart={() => addToCart(box)}
                  onPatchStatus={(id) => handleStatusChange(id, box.status)}
                  onEdit={(box) => {
                    setEditingBox(box);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Boxes;
