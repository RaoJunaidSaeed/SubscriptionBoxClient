import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [selectedUserActivity, setSelectedUserActivity] = useState(null);
  const [viewDetail, setViewDetail] = useState(null);

  // --- UNIFIED MODAL STATE ---
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState({ type: null, data: null });

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data.data);
    } catch (err) {
      toast.error('Failed to load users');
    }
  };

  const viewActivity = async (userId) => {
    try {
      const res = await api.get(`/admin/users/${userId}/activity`);
      // Attach userId to activity so we can update counts in the main table
      setSelectedUserActivity({ ...res.data.data, userId });
      if (window.innerWidth < 1024) {
        document.getElementById('activity-panel')?.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (err) {
      toast.error('Error fetching activity');
    }
  };

  // --- 1. OPEN DELETE MODAL ---
  const openDeleteModal = (type, data) => {
    setDeleteTarget({ type, data });
    setIsDeleteModalOpen(true);
  };

  // --- 2. CONFIRM DELETE (Handles User, Item, or Box) ---
  const confirmDelete = async () => {
    const { type, data } = deleteTarget;
    const deleteToast = toast.loading(`Deleting ${type}...`);

    try {
      if (type === 'user') {
        await api.delete(`/admin/users/${data._id}`);
        setUsers(users.filter((u) => u._id !== data._id));
        if (selectedUserActivity?.userId === data._id) setSelectedUserActivity(null);
      } else if (type === 'item') {
        await api.delete(`/admin/items/${data._id}`); // Admin-specific route
        setSelectedUserActivity((prev) => ({
          ...prev,
          items: prev.items.filter((i) => i._id !== data._id),
        }));
        setUsers(
          users.map((u) =>
            u._id === selectedUserActivity.userId ? { ...u, itemCount: u.itemCount - 1 } : u
          )
        );
      } else if (type === 'box') {
        await api.delete(`/admin/boxes/${data._id}`); // Admin-specific route
        setSelectedUserActivity((prev) => ({
          ...prev,
          boxes: prev.boxes.filter((b) => b._id !== data._id),
        }));
        setUsers(
          users.map((u) =>
            u._id === selectedUserActivity.userId ? { ...u, boxCount: u.boxCount - 1 } : u
          )
        );
      }

      toast.success(`${type} deleted successfully`, { id: deleteToast });
      setIsDeleteModalOpen(false);
      setDeleteTarget({ type: null, data: null });
    } catch (err) {
      toast.error(`Delete failed: ${err.message}`, { id: deleteToast });
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="bg-[#F8F8F8] min-h-screen">
      <div className="max-w-7xl mx-auto p-4 sm:p-8">
        <h1 className="text-xl sm:text-2xl font-black text-slate-800 uppercase mb-8 tracking-tighter">
          System <span className="text-[#FEAF00]">Administration</span>
        </h1>

        <div className="flex flex-col gap-8">
          {/* --- SECTION 1: USER MANAGEMENT --- */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100">
              <h3 className="font-black text-[10px] uppercase text-slate-400 tracking-widest">
                User Management
              </h3>
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block">
              <table className="w-full text-left">
                <thead className="bg-white border-b border-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">
                      User
                    </th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">
                      Stats
                    </th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-800">
                          {u.firstName} {u.lastName}
                        </div>
                        <div className="text-[10px] text-slate-400 font-medium">{u.email}</div>
                      </td>
                      <td className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-tighter">
                        <span className="text-[#FEAF00]">{u.itemCount}</span> Items | {u.boxCount}{' '}
                        Boxes
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => viewActivity(u._id)}
                          className="text-[#FEAF00] font-black text-[10px] uppercase mr-6 hover:underline transition-all"
                        >
                          View Activity
                        </button>
                        <button
                          onClick={() => openDeleteModal('user', u)}
                          className="text-red-500 font-black text-[10px] uppercase hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="block md:hidden divide-y divide-slate-100">
              {users.map((u) => (
                <div key={u._id} className="p-5 hover:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="font-bold text-slate-800 text-base">
                        {u.firstName} {u.lastName}
                      </div>
                      <div className="text-[10px] text-slate-400 font-medium">{u.email}</div>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] font-bold text-slate-600 uppercase bg-slate-100 px-2 py-1 rounded">
                        {u.itemCount} I / {u.boxCount} B
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => viewActivity(u._id)}
                      className="flex-1 py-3 bg-[#FEAF00]/10 text-[#FEAF00] rounded-lg font-black text-[10px] uppercase tracking-widest active:scale-95"
                    >
                      View Activity
                    </button>
                    <button
                      onClick={() => openDeleteModal('user', u)}
                      className="flex-1 py-3 bg-red-50 text-red-500 rounded-lg font-black text-[10px] uppercase tracking-widest active:scale-95"
                    >
                      Delete User
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* --- SECTION 2: ACTIVITY DETAIL PANEL --- */}
          <div
            id="activity-panel"
            className="bg-white rounded-xl p-6 sm:p-8 border border-slate-100 min-h-[300px] shadow-sm"
          >
            <h3 className="font-black text-xs uppercase text-slate-400 mb-6 tracking-widest border-b pb-4">
              Detailed Activity Audit
            </h3>
            {!selectedUserActivity ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-300">
                <svg
                  className="w-12 h-12 mb-2 opacity-20"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <p className="italic text-xs font-medium">
                  Select a user above to inspect their data
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Items Subsection */}
                <div className="space-y-4">
                  <h4 className="font-black text-[10px] uppercase text-slate-400 tracking-widest px-1">
                    Inventory Items
                  </h4>
                  {selectedUserActivity.items.map((item) => (
                    <div key={item._id} className="flex gap-2 group">
                      <div
                        onClick={() => setViewDetail(item)}
                        className="flex-1 text-xs py-3 px-4 flex justify-between bg-slate-50 rounded-lg cursor-pointer hover:border-[#FEAF00] border border-transparent transition-all"
                      >
                        <span className="font-bold text-slate-700">{item.name}</span>
                        <span className="text-[#FEAF00] font-black">${item.costPrice}</span>
                      </div>
                      <button
                        onClick={() => openDeleteModal('item', item)}
                        className="p-3 text-red-400 hover:text-red-600 bg-red-50 rounded-lg transition-colors"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>

                {/* Boxes Subsection */}
                <div className="space-y-4">
                  <h4 className="font-black text-[10px] uppercase text-slate-400 tracking-widest px-1">
                    Subscription Boxes
                  </h4>
                  {selectedUserActivity.boxes.map((box) => (
                    <div key={box._id} className="flex gap-2 group">
                      <div
                        onClick={() => setViewDetail(box)}
                        className="flex-1 text-xs py-3 px-4 flex justify-between bg-slate-50 rounded-lg cursor-pointer hover:border-slate-800 border border-transparent transition-all"
                      >
                        <span className="font-bold text-slate-700">{box.themeName}</span>
                        <span className="font-black uppercase text-slate-400 text-[10px]">
                          {box.status}
                        </span>
                      </div>
                      <button
                        onClick={() => openDeleteModal('box', box)}
                        className="p-3 text-red-400 hover:text-red-600 bg-red-50 rounded-lg transition-colors"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* --- ✅ UNIFIED DELETE MODAL --- */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-red-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h3 className="text-center font-black text-slate-800 uppercase tracking-tighter text-xl">
              Confirm Deletion
            </h3>
            <p className="text-center text-slate-500 text-[11px] mt-2 leading-relaxed">
              Are you sure you want to delete this{' '}
              <span className="text-slate-800 font-bold font-mono">{deleteTarget.type}</span>? This
              action cannot be undone.
            </p>
            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="flex-1 py-3 text-[10px] font-black uppercase text-slate-400"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-3 bg-red-500 text-white rounded-xl text-[10px] font-black uppercase active:scale-95 transition-all"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- DETAIL MODAL --- */}
      {viewDetail && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200 relative">
            <button
              onClick={() => setViewDetail(null)}
              className="absolute top-4 right-4 text-slate-300 hover:text-slate-600"
            >
              ✕
            </button>
            <span className="text-[10px] font-black uppercase text-[#FEAF00] bg-[#FEAF00]/10 px-2 py-1 rounded">
              Audit Record
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 uppercase mt-2 tracking-tighter truncate">
              {viewDetail.name || viewDetail.themeName}
            </h2>
            <div className="space-y-4 mt-6">
              <div className="flex justify-between border-b border-slate-50 py-3">
                <span className="text-slate-400 text-[10px] font-black uppercase">Type</span>
                <span className="text-slate-800 font-bold text-xs uppercase">
                  {viewDetail.category || viewDetail.status}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-50 py-3">
                <span className="text-slate-400 text-[10px] font-black uppercase">Value</span>
                <span className="text-[#FEAF00] font-black text-xs">
                  ${viewDetail.costPrice || 'Built Box'}
                </span>
              </div>
            </div>
            <button
              onClick={() => setViewDetail(null)}
              className="w-full mt-8 bg-slate-900 text-white py-4 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg"
            >
              Close Audit
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
