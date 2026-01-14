const StatsGrid = ({ boxes }) => {
  // 1. Calculate Metrics
  const totalBoxes = boxes.length;
  const activeBoxes = boxes.filter((b) => b.status === 'Active').length;
  const shippedBoxes = boxes.filter((b) => b.status === 'Shipped').length;

  // Calculate total potential revenue from Active boxes
  const totalRevenue = boxes
    .filter((b) => b.status === 'Active')
    .reduce((acc, curr) => acc + (curr.price || 0), 0);

  const stats = [
    {
      label: 'Total Revenue',
      value: `Rs. ${totalRevenue.toLocaleString()}`,
      icon: '💰',
      // Using the light blue/cyan accent from your Figma stats card
      color: 'bg-[#F0FBFF] text-[#00A7FF]',
    },
    {
      label: 'Active Subscriptions',
      value: activeBoxes,
      icon: '🚀',
      // Solid Gold background to match the primary "Users" card in your image
      color: 'bg-[#FEAF00] text-white',
    },
    {
      label: 'Shipped Boxes',
      value: shippedBoxes,
      icon: '📦',
      // Pink accent from the "Course" card in your Figma design
      color: 'bg-[#FEF6FB] text-[#D700FF]',
    },
    {
      label: 'Pending Planning',
      value: totalBoxes - (activeBoxes + shippedBoxes),
      icon: '📝',
      // Muted gold/cream accent
      color: 'bg-[#FEAF00]/10 text-[#FEAF00]',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
      {stats.map((stat, index) => (
        <div
          key={index}
          className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm flex flex-col items-start hover:shadow-xl transition-all duration-300 group"
        >
          <div
            className={`p-4 rounded-xl mb-4 transition-transform group-hover:scale-110 shadow-sm ${stat.color}`}
          >
            <span className="text-2xl">{stat.icon}</span>
          </div>
          <h4 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-1">
            {stat.label}
          </h4>
          <span className="text-3xl font-black text-slate-900 tracking-tight">{stat.value}</span>
        </div>
      ))}
    </div>
  );
};

export default StatsGrid;
