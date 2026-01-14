import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [boxes, setBoxes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [stats, setStats] = useState([]);

  // 1. REUSABLE DATA FETCHING LOGIC
  const fetchAndCalculate = async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      const [userRes, boxRes, itemRes] = await Promise.all([
        api.get('/auth/me'),
        api.get('/boxes'),
        api.get('/items'),
      ]);

      const role = userRes.data.role;
      setIsAdmin(role === 'admin');

      const allBoxes = boxRes.data;
      const allItems = itemRes.data;

      // 2. DYNAMIC MATH: Recalculate every time data is fetched
      const shippedBoxes = allBoxes.filter((b) => b.status === 'Shipped');
      const activeBoxes = allBoxes.filter((b) => b.status === 'Active');

      const totalRevenue = shippedBoxes.reduce((sum, b) => sum + Number(b.price || 0), 0);
      const inventoryValue = allItems.reduce((sum, i) => sum + Number(i.costPrice || 0), 0);

      const shipmentRate =
        allBoxes.length > 0 ? ((shippedBoxes.length / allBoxes.length) * 100).toFixed(0) : 0;

      // 3. UPDATE STATS STATE DYNAMICALLY
      if (role === 'admin') {
        setStats([
          {
            label: 'Total Revenue',
            value: `Rs. ${totalRevenue.toLocaleString()}`,
            icon: '💰',
            color: 'bg-green-500',
            desc: 'Real-time Earnings',
          },
          {
            label: 'Inventory Value',
            value: `Rs. ${inventoryValue.toLocaleString()}`,
            icon: '🏗️',
            color: 'bg-blue-500',
            desc: 'Stock Asset Cost',
          },
          {
            label: 'Shipment Rate',
            value: `${shipmentRate}%`,
            icon: '📈',
            color: 'bg-purple-500',
            desc: 'Efficiency Score',
          },
          {
            label: 'Active Fleet',
            value: activeBoxes.length.toString().padStart(2, '0'),
            icon: '🚚',
            color: 'bg-[#FEAF00]',
            desc: 'Processing Now',
          },
        ]);
      } else {
        setStats([
          {
            label: 'My Orders',
            value: shippedBoxes.length.toString(),
            icon: '🛍️',
            color: 'bg-blue-500',
          },
          {
            label: 'Active Shipments',
            value: shippedBoxes.length.toString(),
            icon: '🚚',
            color: 'bg-green-500',
          },
          {
            label: 'Total Spent',
            value: `Rs. ${totalRevenue.toLocaleString()}`,
            icon: '💰',
            color: 'bg-[#FEAF00]',
          },
        ]);
      }

      setBoxes(allBoxes.filter((b) => b.status !== 'Planning'));
    } catch (err) {
      console.error('Dynamic Sync Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // INITIAL LOAD
  useEffect(() => {
    fetchAndCalculate(true);
  }, []);

  // 4. BACKGROUND POLLING: Auto-sync every 5 seconds
  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchAndCalculate(false); // Fetch silently in background
    }, 5000);

    return () => clearInterval(intervalId); // Cleanup
  }, []);

  const addToCart = (box) => {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const exists = cart.find((item) => item._id === box._id);
    if (exists) return toast.error('Already in cart!');

    const updatedCart = [...cart, { ...box, quantity: 1 }];
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    window.dispatchEvent(new Event('cartUpdated'));
    toast.success(`${box.themeName} added to cart!`);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 bg-[#F8F8F8] min-h-screen">
      {/* --- HERO SECTION --- */}
      <div
        className={`relative overflow-hidden rounded-[2rem] p-8 md:p-12 text-white mb-10 shadow-2xl transition-colors duration-700 ${
          isAdmin ? 'bg-slate-900' : 'bg-[#1e293b]'
        }`}
      >
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-[#FEAF00] text-[#1e293b] text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest inline-block">
                {isAdmin ? 'System Administrator' : 'Premium Member'}
              </span>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-[9px] font-bold uppercase tracking-widest text-green-400">
                  Live Sync
                </span>
              </div>
            </div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase mb-4 leading-none">
              {isAdmin ? 'Operation' : 'Welcome Back,'} <br />
              <span className="text-[#FEAF00]">{isAdmin ? 'Control' : 'Collector'}</span>
            </h1>
            <p className="text-slate-400 text-sm md:text-base max-w-md font-medium">
              {isAdmin
                ? 'Data is being fetched live from the warehouse. Monitor financial growth and logistics performance.'
                : 'Explore our latest curated collections. Your shipments update automatically.'}
            </p>
          </div>
          <div className="hidden lg:block">
            <div className="text-8xl">{isAdmin ? '📊' : '📦'}</div>
          </div>
        </div>
      </div>

      {/* --- STATS GRID (DYNAMIC) --- */}
      <div
        className={`grid grid-cols-1 gap-6 mb-12 ${isAdmin ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}
      >
        {stats.map((stat, i) => (
          <div
            key={i}
            className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col hover:shadow-md transition-all group overflow-hidden relative"
          >
            <div className="flex items-center gap-4 mb-4">
              <div
                className={`w-12 h-12 ${stat.color} rounded-2xl flex items-center justify-center text-xl shadow-inner group-hover:scale-110 transition-transform`}
              >
                {stat.icon}
              </div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tighter transition-all">
                {stat.value}
              </h3>
            </div>
            <div className="z-10">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
                {stat.label}
              </p>
              {isAdmin && (
                <p className="text-[9px] text-slate-300 font-bold uppercase">{stat.desc}</p>
              )}
            </div>
            <div className="absolute -bottom-2 -right-2 text-6xl opacity-[0.03] pointer-events-none group-hover:scale-125 transition-transform">
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      {/* --- GRID HEADER --- */}
      <div className="flex items-center justify-between mb-8 px-2">
        <div className="flex items-center gap-4">
          <div className="w-2 h-8 bg-[#FEAF00] rounded-full"></div>
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">
            {isAdmin ? 'Warehouse Stock' : 'New Collections'}
          </h2>
        </div>
        <Link to="/boxes" className="text-xs font-black text-[#FEAF00] uppercase hover:underline">
          {isAdmin ? 'Manage Inventory →' : 'View All Boxes →'}
        </Link>
      </div>

      {/* --- BOXES GRID (DYNAMIC) --- */}
      {loading ? (
        <div className="py-20 text-center font-black text-slate-300 uppercase tracking-widest text-xs animate-pulse">
          Connecting to Database...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {boxes.map((box) => (
            <div
              key={box._id}
              className="group bg-white rounded-[2.5rem] p-4 shadow-sm hover:shadow-2xl border border-slate-50 transition-all duration-500 flex flex-col"
            >
              <div className="relative h-64 bg-[#F8F8F8] rounded-[2rem] mb-6 overflow-hidden flex items-center justify-center group-hover:bg-[#FEAF00]/5 transition-colors">
                <span className="text-7xl transform group-hover:scale-110 transition-transform duration-500">
                  {box.status === 'Shipped' ? '🚚' : '📦'}
                </span>
                <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
                  <span
                    className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase ${
                      box.status === 'Shipped'
                        ? 'bg-green-100 text-green-600'
                        : 'bg-[#FEAF00]/20 text-[#FEAF00]'
                    }`}
                  >
                    {box.status}
                  </span>
                  <span className="bg-white/80 backdrop-blur-md px-3 py-1 rounded-full text-[9px] font-black uppercase text-slate-400">
                    ID: {box._id.slice(-6)}
                  </span>
                </div>
              </div>

              <div className="px-4 pb-6 flex-1 flex flex-col">
                <h3 className="font-black text-xl text-slate-800 uppercase tracking-tighter mb-2">
                  {box.themeName}
                </h3>
                <div className="text-2xl font-black text-slate-900 mb-4">
                  <span className="text-sm font-medium text-slate-400 mr-1">Rs.</span>
                  {box.price}
                </div>

                <div className="flex flex-wrap gap-1.5 mb-6">
                  {box.items.slice(0, 3).map((item, i) => (
                    <span
                      key={i}
                      className="text-[10px] font-bold bg-slate-50 text-slate-500 px-3 py-1 rounded-full uppercase border border-slate-100"
                    >
                      {item.name}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() =>
                    isAdmin ? toast('Visit Box Manager to modify', { icon: '⚙️' }) : addToCart(box)
                  }
                  className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl active:scale-95 ${
                    isAdmin
                      ? 'bg-slate-100 text-slate-400 cursor-default'
                      : 'bg-slate-900 text-white hover:bg-[#FEAF00] shadow-slate-200'
                  }`}
                >
                  {isAdmin ? 'System Locked' : 'Add to Collection'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;

// import { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import api from '../api/axios';
// import toast from 'react-hot-toast';

// const Dashboard = () => {
//   const [boxes, setBoxes] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [isAdmin, setIsAdmin] = useState(false);
//   const [stats, setStats] = useState([]);

//   useEffect(() => {
//     const fetchAndCalculate = async () => {
//       try {
//         setLoading(true);

//         // 1. Verify Role and fetch data simultaneously
//         const [userRes, boxRes, itemRes] = await Promise.all([
//           api.get('/auth/me'),
//           api.get('/boxes'),
//           api.get('/items'),
//         ]);

//         const role = userRes.data.role;
//         setIsAdmin(role === 'admin');

//         const allBoxes = boxRes.data;
//         const allItems = itemRes.data;

//         // 2. Admin Logic: Calculate Real-time Business Metrics
//         const shippedBoxes = allBoxes.filter((b) => b.status === 'Shipped');
//         const activeBoxes = allBoxes.filter((b) => b.status === 'Active');

//         // Financials
//         const totalRevenue = shippedBoxes.reduce((sum, b) => sum + Number(b.price || 0), 0);
//         const inventoryValue = allItems.reduce((sum, i) => sum + Number(i.costPrice || 0), 0);

//         // Logistics Performance
//         const shipmentRate =
//           allBoxes.length > 0 ? ((shippedBoxes.length / allBoxes.length) * 100).toFixed(0) : 0;

//         // 3. Set Dynamic Stats based on Role
//         if (role === 'admin') {
//           setStats([
//             {
//               label: 'Total Revenue',
//               value: `Rs. ${totalRevenue.toLocaleString()}`,
//               icon: '💰',
//               color: 'bg-green-500',
//               desc: 'Net from shipped',
//             },
//             {
//               label: 'Inventory Value',
//               value: `Rs. ${inventoryValue.toLocaleString()}`,
//               icon: '🏗️',
//               color: 'bg-blue-500',
//               desc: 'Stock asset cost',
//             },
//             {
//               label: 'Shipment Rate',
//               value: `${shipmentRate}%`,
//               icon: '📈',
//               color: 'bg-purple-500',
//               desc: 'Success vs Plan',
//             },
//             {
//               label: 'Active Fleet',
//               value: activeBoxes.length.toString().padStart(2, '0'),
//               icon: '🚚',
//               color: 'bg-[#FEAF00]',
//               desc: 'Ready to ship',
//             },
//           ]);
//         } else {
//           // Standard User Stats
//           setStats([
//             { label: 'My Orders', value: '12', icon: '🛍️', color: 'bg-blue-500' },
//             {
//               label: 'Active Shipments',
//               value: shippedBoxes.length.toString(),
//               icon: '🚚',
//               color: 'bg-green-500',
//             },
//             { label: 'Total Spent', value: 'Rs. 14,500', icon: '💰', color: 'bg-[#FEAF00]' },
//           ]);
//         }

//         setBoxes(allBoxes.filter((b) => b.status !== 'Planning'));
//         setLoading(false);
//       } catch (err) {
//         console.error('Dashboard Error:', err);
//         setLoading(false);
//       }
//     };

//     fetchAndCalculate();
//   }, []);

//   const addToCart = (box) => {
//     const cart = JSON.parse(localStorage.getItem('cart')) || [];
//     const exists = cart.find((item) => item._id === box._id);
//     if (exists) return toast.error('Already in cart!');

//     const updatedCart = [...cart, { ...box, quantity: 1 }];
//     localStorage.setItem('cart', JSON.stringify(updatedCart));
//     window.dispatchEvent(new Event('cartUpdated'));
//     toast.success(`${box.themeName} added to cart!`);
//   };

//   return (
//     <div className="max-w-7xl mx-auto p-4 md:p-8 bg-[#F8F8F8] min-h-screen">
//       {/* --- ADMIN/USER HERO SECTION --- */}
//       <div
//         className={`relative overflow-hidden rounded-[2rem] p-8 md:p-12 text-white mb-10 shadow-2xl transition-colors duration-700 ${
//           isAdmin ? 'bg-slate-900' : 'bg-[#1e293b]'
//         }`}
//       >
//         <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
//           <div>
//             <span className="bg-[#FEAF00] text-[#1e293b] text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest mb-4 inline-block">
//               {isAdmin ? 'System Administrator' : 'Premium Member'}
//             </span>
//             <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase mb-4 leading-none">
//               {isAdmin ? 'Operation' : 'Welcome Back,'} <br />
//               <span className="text-[#FEAF00]">{isAdmin ? 'Control' : 'Collector'}</span>
//             </h1>
//             <p className="text-slate-400 text-sm md:text-base max-w-md font-medium">
//               {isAdmin
//                 ? 'Monitor financial growth, inventory overhead, and logistics performance in real-time.'
//                 : 'Your collections are curated and ready. Track your current shipments below.'}
//             </p>
//           </div>
//           <div className="hidden lg:block">
//             <div className="w-48 h-48 bg-[#FEAF00] rounded-full filter blur-3xl opacity-20 absolute -top-10 -right-10"></div>
//             <div className="text-8xl">{isAdmin ? '📊' : '📦'}</div>
//           </div>
//         </div>
//       </div>

//       {/* --- DYNAMIC STATS GRID --- */}
//       <div
//         className={`grid grid-cols-1 gap-6 mb-12 ${isAdmin ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}
//       >
//         {stats.map((stat, i) => (
//           <div
//             key={i}
//             className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col hover:shadow-md transition-all group"
//           >
//             <div className="flex items-center gap-4 mb-4">
//               <div
//                 className={`w-12 h-12 ${stat.color} rounded-2xl flex items-center justify-center text-xl shadow-inner group-hover:scale-110 transition-transform`}
//               >
//                 {stat.icon}
//               </div>
//               <h3 className="text-2xl font-black text-slate-800 tracking-tighter">{stat.value}</h3>
//             </div>
//             <div>
//               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
//                 {stat.label}
//               </p>
//               {isAdmin && (
//                 <p className="text-[9px] text-slate-300 font-bold uppercase">{stat.desc}</p>
//               )}
//             </div>
//           </div>
//         ))}
//       </div>

//       {/* --- SECTION HEADER --- */}
//       <div className="flex items-center justify-between mb-8 px-2">
//         <div className="flex items-center gap-4">
//           <div className="w-2 h-8 bg-[#FEAF00] rounded-full"></div>
//           <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">
//             {isAdmin ? 'Warehouse Stock' : 'New Collections'}
//           </h2>
//         </div>
//         <Link to="/boxes" className="text-xs font-black text-[#FEAF00] uppercase hover:underline">
//           {isAdmin ? 'Manage Inventory →' : 'View All Boxes →'}
//         </Link>
//       </div>

//       {/* --- BOXES GRID --- */}
//       {loading ? (
//         <div className="py-20 text-center font-black text-slate-300 uppercase tracking-widest text-xs animate-pulse">
//           Syncing Warehouse...
//         </div>
//       ) : (
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
//           {boxes.map((box) => (
//             <div
//               key={box._id}
//               className="group bg-white rounded-[2.5rem] p-4 shadow-sm hover:shadow-2xl border border-slate-50 transition-all duration-500 flex flex-col"
//             >
//               <div className="relative h-64 bg-[#F8F8F8] rounded-[2rem] mb-6 overflow-hidden flex items-center justify-center group-hover:bg-[#FEAF00]/5 transition-colors">
//                 <span className="text-7xl transform group-hover:scale-110 transition-transform duration-500">
//                   {box.status === 'Shipped' ? '🚚' : '📦'}
//                 </span>
//                 <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
//                   <span
//                     className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase ${
//                       box.status === 'Shipped'
//                         ? 'bg-green-100 text-green-600'
//                         : 'bg-[#FEAF00]/20 text-[#FEAF00]'
//                     }`}
//                   >
//                     {box.status}
//                   </span>
//                   <span className="bg-white/80 backdrop-blur-md px-3 py-1 rounded-full text-[9px] font-black uppercase text-slate-400">
//                     ID: {box._id.slice(-6)}
//                   </span>
//                 </div>
//               </div>

//               <div className="px-4 pb-6 flex-1 flex flex-col">
//                 <h3 className="font-black text-xl text-slate-800 uppercase tracking-tighter mb-2">
//                   {box.themeName}
//                 </h3>
//                 <div className="text-2xl font-black text-slate-900 mb-4">
//                   <span className="text-sm font-medium text-slate-400 mr-1">Rs.</span>
//                   {box.price}
//                 </div>

//                 <div className="flex flex-wrap gap-1.5 mb-6">
//                   {box.items.slice(0, 3).map((item, i) => (
//                     <span
//                       key={i}
//                       className="text-[10px] font-bold bg-slate-50 text-slate-500 px-3 py-1 rounded-full uppercase border border-slate-100"
//                     >
//                       {item.name}
//                     </span>
//                   ))}
//                 </div>

//                 <button
//                   onClick={() =>
//                     isAdmin
//                       ? toast('Switch to Box Manager to edit', { icon: '⚒️' })
//                       : addToCart(box)
//                   }
//                   className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl active:scale-95 ${
//                     isAdmin
//                       ? 'bg-slate-100 text-slate-400 cursor-default'
//                       : 'bg-slate-900 text-white hover:bg-[#FEAF00] shadow-slate-200'
//                   }`}
//                 >
//                   {isAdmin ? 'Admin View Only' : 'Add to Collection'}
//                 </button>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// export default Dashboard;
