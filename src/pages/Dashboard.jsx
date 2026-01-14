import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import StatsGrid from '../components/StatsGrid';
import api from '../api/axios';

const Dashboard = () => {
  const [boxes, setBoxes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActiveBoxes = async () => {
      try {
        const res = await api.get('/boxes');
        // Filter to show only 'Active' or 'Shipped' boxes (hiding 'Planning' ones)
        const availableBoxes = res.data.filter((box) => box.status === 'Shipped');
        setBoxes(availableBoxes);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchActiveBoxes();
  }, []);

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 bg-[#F8F8F8] min-h-screen">
      {/* --- HERO SECTION: Swapped Indigo for Figma Yellow/Gold --- */}
      <div className="bg-[#FEAF00] rounded-3xl p-8 md:p-12 text-[#1e293b] mb-12 shadow-xl flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="text-center md:text-left">
          {/* Added the Vertical Line Accent from your Figma image */}
          <div className="flex items-center gap-4 mb-3">
            <div className="w-1.5 h-10 bg-[#1e293b] rounded-full hidden md:block"></div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight uppercase">
              Ready to Ship 🚀
            </h1>
          </div>
          <p className="text-[#1e293b]/80 text-sm md:text-lg font-medium max-w-lg">
            Browse our collection of active subscription boxes, curated and ready for your
            customers.
          </p>
        </div>
        <Link
          to="/boxes"
          className="bg-[#1e293b] text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg active:scale-95 whitespace-nowrap uppercase tracking-wider"
        >
          Manage Boxes →
        </Link>
      </div>

      <StatsGrid boxes={boxes} />

      {/* --- SECTION HEADER --- */}
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-800 border-l-4 border-[#FEAF00] pl-4">
          Available Subscriptions
        </h2>
        <span className="bg-[#FEAF00]/10 text-[#FEAF00] text-xs font-bold px-3 py-1 rounded-full">
          {boxes.length} Active
        </span>
      </div>

      {/* --- BOXES GRID --- */}
      {loading ? (
        <div className="py-20 text-center text-slate-400">Loading your boxes...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {boxes.length > 0 ? (
            boxes.map((box) => (
              <div
                key={box._id}
                className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 group hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                {/* Status Color Bar: Uses Figma Yellow for Active */}
                <div
                  className={`h-2 w-full ${
                    box.status === 'Active' ? 'bg-[#FEAF00]' : 'bg-slate-300'
                  }`}
                ></div>

                <div className="p-6 md:p-8 flex flex-col flex-1">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-bold text-xl text-slate-800 leading-tight uppercase">
                      {box.themeName}
                    </h3>
                    <span
                      className={`text-[10px] uppercase font-bold px-2.5 py-1 rounded-full border ${
                        box.status === 'Active'
                          ? 'bg-[#FEAF00]/10 text-[#FEAF00] border-[#FEAF00]/20'
                          : 'bg-slate-50 text-slate-500 border-slate-100'
                      }`}
                    >
                      {box.status}
                    </span>
                  </div>

                  <div className="text-3xl font-black text-slate-900 mb-6">
                    <span className="text-lg text-slate-400 font-medium mr-1">Rs.</span>
                    {box.price}
                  </div>

                  <div className="bg-[#F8F8F8] rounded-2xl p-4 mb-6 flex-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                      Inside Box
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {box.items.slice(0, 5).map((item, i) => (
                        <span
                          key={i}
                          className="text-xs font-medium bg-white border border-slate-200 text-slate-600 px-2.5 py-1 rounded-lg"
                        >
                          {item.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button className="w-full py-3.5 rounded-xl bg-[#F8F8F8] text-slate-500 font-bold text-sm hover:bg-[#FEAF00] hover:text-white transition-all uppercase tracking-widest">
                    Read Only
                  </button>
                </div>
              </div>
            ))
          ) : (
            /* Empty State */
            <div className="col-span-full py-20 bg-white rounded-3xl border-2 border-dashed border-[#FEAF00]/30 text-center">
              <div className="mb-4 text-4xl">📦</div>
              <h3 className="text-lg font-bold text-slate-700 mb-2">No Active Boxes</h3>
              <Link
                to="/boxes"
                className="inline-block bg-[#FEAF00] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#e59d00] transition-colors uppercase tracking-widest"
              >
                Go to Box Manager
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
