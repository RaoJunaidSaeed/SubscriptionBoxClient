import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem('cart')) || [];
    setCartItems(savedCart);
  }, []);

  const updateQuantity = (index, delta) => {
    const newCart = [...cartItems];
    const newQty = (newCart[index].quantity || 1) + delta;
    if (newQty < 1) return;

    newCart[index].quantity = newQty;
    setCartItems(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const removeFromCart = (index) => {
    const newCart = cartItems.filter((_, i) => i !== index);
    setCartItems(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
    window.dispatchEvent(new Event('cartUpdated'));
    toast.success('Removed from collection');
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.price) * (item.quantity || 1),
    0
  );
  const deliveryFee = cartItems.length > 0 ? 150 : 0; // Fixed delivery fee in Rs.
  const total = subtotal + deliveryFee;

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-10 min-h-screen bg-[#F8F8F8]">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
        <Link to="/" className="hover:text-slate-600">
          Home
        </Link>
        <span>&gt;</span>
        <span className="text-slate-800">Cart</span>
      </nav>

      <h1 className="text-4xl font-black text-slate-800 uppercase tracking-tighter mb-8">
        Your <span className="text-[#FEAF00]">Cart</span>
      </h1>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200">
          <p className="text-slate-400 font-bold uppercase tracking-widest text-sm mb-6">
            Your collection is empty
          </p>
          <Link
            to="/boxes"
            className="bg-[#FEAF00] text-white px-10 py-4 rounded-xl font-black uppercase text-xs tracking-widest shadow-lg shadow-[#FEAF00]/20 inline-block"
          >
            Browse Market
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT: ITEM LIST */}
          <div className="lg:col-span-2 space-y-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm h-fit">
            {cartItems.map((item, index) => (
              <div
                key={index}
                className={`flex gap-4 py-6 ${
                  index !== cartItems.length - 1 ? 'border-b border-slate-100' : ''
                }`}
              >
                {/* Image Placeholder */}
                <div className="w-24 h-24 md:w-32 md:h-32 bg-[#F8F8F8] rounded-2xl flex items-center justify-center text-3xl md:text-4xl border border-slate-50 flex-shrink-0">
                  📦
                </div>

                {/* Info */}
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-black text-slate-800 uppercase text-sm md:text-lg tracking-tight leading-none">
                        {item.themeName}
                      </h3>
                      <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase">
                        Category: <span className="text-slate-600">Subscription Box</span>
                      </p>
                    </div>
                    <button
                      onClick={() => removeFromCart(index)}
                      className="text-red-500 hover:bg-red-50 p-1 rounded-lg transition-colors"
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

                  <div className="flex justify-between items-end mt-4">
                    <p className="text-xl font-black text-slate-900 leading-none">
                      <span className="text-xs font-medium text-slate-400 mr-0.5">Rs.</span>
                      {item.price}
                    </p>

                    {/* Quantity Controller */}
                    <div className="flex items-center bg-[#F8F8F8] rounded-full px-4 py-2 border border-slate-100">
                      <button
                        onClick={() => updateQuantity(index, -1)}
                        className="text-lg font-bold text-slate-800 hover:text-[#FEAF00] px-2"
                      >
                        -
                      </button>
                      <span className="px-4 font-black text-sm text-slate-800">
                        {item.quantity || 1}
                      </span>
                      <button
                        onClick={() => updateQuantity(index, 1)}
                        className="text-lg font-bold text-slate-800 hover:text-[#FEAF00] px-2"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* RIGHT: ORDER SUMMARY */}
          <div className="lg:col-span-1">
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-lg sticky top-24">
              <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-8">
                Order Summary
              </h2>

              <div className="space-y-5 mb-8">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-bold uppercase text-[11px] tracking-widest">
                    Subtotal
                  </span>
                  <span className="font-black text-slate-800">Rs. {subtotal}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-bold uppercase text-[11px] tracking-widest">
                    Delivery Fee
                  </span>
                  <span className="font-black text-slate-800">Rs. {deliveryFee}</span>
                </div>
                <div className="pt-5 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-slate-800 font-black uppercase text-sm tracking-tighter">
                    Total
                  </span>
                  <span className="text-2xl font-black text-slate-900 tracking-tighter">
                    Rs. {total}
                  </span>
                </div>
              </div>

              {/* Promo Code */}
              <div className="flex gap-2 mb-6">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    placeholder="Add promo code"
                    className="w-full bg-[#F8F8F8] border border-slate-100 rounded-xl px-4 py-3 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#FEAF00]/20"
                  />
                </div>
                <button className="bg-slate-900 text-white px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-black transition-all">
                  Apply
                </button>
              </div>

              <button className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 group hover:bg-black transition-all shadow-xl shadow-slate-200 active:scale-[0.98]">
                Go to Checkout
                <svg
                  className="w-4 h-4 transition-transform group-hover:translate-x-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="3"
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
