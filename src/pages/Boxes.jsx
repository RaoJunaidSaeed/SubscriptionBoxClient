import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import BoxCard from '../components/BoxCard';
import BoxForm from '../components/BoxForm';
import ConfirmationModal from '../components/ConfirmationModal'; // <--- Import Modal

const Boxes = () => {
  const [boxes, setBoxes] = useState([]);
  const [items, setItems] = useState([]);
  const [editingBox, setEditingBox] = useState(null);

  // --- MODAL STATE ---
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [boxToDelete, setBoxToDelete] = useState(null);

  // 1. Load Data
  const loadData = async () => {
    try {
      const [boxRes, itemRes] = await Promise.all([api.get('/boxes'), api.get('/items')]);
      setBoxes(boxRes.data);
      setItems(itemRes.data);
    } catch (err) {
      console.error('Error loading data', err);
      toast.error('Failed to load data from server');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // 2. Handlers

  // --- CREATE & UPDATE ---
  const handleCreateOrUpdate = async (formData) => {
    const loadingToast = toast.loading(editingBox ? 'Updating Box...' : 'Creating Box...');

    try {
      if (editingBox) {
        await api.put(`/boxes/${editingBox._id}`, formData);
        toast.success('Box updated successfully!', { id: loadingToast });
        setEditingBox(null);
      } else {
        await api.post('/boxes', formData);
        toast.success('New box created!', { id: loadingToast });
      }
      loadData();
    } catch (err) {
      console.error(err);
      toast.error('Operation failed. Check inputs.', { id: loadingToast });
    }
  };

  // --- DELETE LOGIC (UPDATED FOR MODAL) ---

  // A. Trigger Modal
  const handleDeleteClick = (id) => {
    setBoxToDelete(id);
    setIsDeleteModalOpen(true);
  };

  // B. Confirm Delete
  const confirmDelete = async () => {
    if (!boxToDelete) return;

    const loadingToast = toast.loading('Deleting box...');
    try {
      await api.delete(`/boxes/${boxToDelete}`);
      toast.success('Box deleted', { id: loadingToast });

      // Update UI immediately (Optimistic UI)
      setBoxes(boxes.filter((b) => b._id !== boxToDelete));

      // Close Modal
      setIsDeleteModalOpen(false);
      setBoxToDelete(null);
    } catch (err) {
      toast.error('Failed to delete box', { id: loadingToast });
    }
  };

  // --- STATUS CHANGE ---
  const handleStatusChange = async (id, currentStatus) => {
    let nextStatus = 'Active';
    if (currentStatus === 'Active') nextStatus = 'Shipped';

    const loadingToast = toast.loading(`Marking as ${nextStatus}...`);

    try {
      await api.patch(`/boxes/${id}`, { status: nextStatus });
      toast.success(`Status updated to ${nextStatus}`, { id: loadingToast });
      loadData();
    } catch (err) {
      toast.error('Failed to update status', { id: loadingToast });
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 relative bg-[#F8F8F8] min-h-screen">
      {/* --- ADD MODAL HERE --- */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Box?"
        message="Are you sure you want to remove this subscription box? This will remove it from the dashboard."
        // Note: You should update the ConfirmationModal to use the #FEAF00 button color
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT COLUMN: FORM */}
        <div className="lg:col-span-1">
          {/* We keep the form clean, but you can update BoxForm to use Yellow buttons */}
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

        {/* RIGHT COLUMN: LIST */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            {/* Vertical Yellow Line Accent from your Figma image */}
            <div className="flex items-center gap-4">
              <div className="w-1.5 h-8 bg-[#FEAF00] rounded-full"></div>
              <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">
                Your Boxes
              </h2>
            </div>
            <span className="text-sm font-bold text-[#FEAF00] bg-[#FEAF00]/10 px-3 py-1 rounded-full">
              {boxes.length} Total
            </span>
          </div>

          {boxes.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-[#FEAF00]/30">
              <p className="text-slate-400 font-medium">No boxes found. Create your first one!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {boxes.map((box) => (
                <BoxCard
                  key={box._id}
                  box={box}
                  onDelete={handleDeleteClick}
                  onPatchStatus={(id) => handleStatusChange(id, box.status)}
                  onEdit={(box) => {
                    setEditingBox(box);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  /* Inside your BoxCard component, ensure:
                   1. Edit button uses text-[#FEAF00] or bg-[#FEAF00]
                   2. Status tags use bg-[#FEAF00]/10 text-[#FEAF00]
                */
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
