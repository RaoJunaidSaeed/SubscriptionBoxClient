import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { UserButton, SignedIn, SignedOut, SignInButton, useUser } from '@clerk/clerk-react';
import api from '../api/axios';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isLoaded } = useUser();
  const [isAdmin, setIsAdmin] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    setCartCount(cart.length);
  };

  useEffect(() => {
    updateCartCount();
    window.addEventListener('cartUpdated', updateCartCount);

    const checkAdminRole = async () => {
      if (isLoaded && user) {
        try {
          const response = await api.get('/auth/me');
          if (response.data.role === 'admin') {
            setIsAdmin(true);
          }
        } catch (error) {
          console.error('Error verifying admin role:', error);
        }
      }
    };
    checkAdminRole();

    return () => window.removeEventListener('cartUpdated', updateCartCount);
  }, [isLoaded, user]);

  const linkClass =
    'text-xs font-black uppercase tracking-widest text-slate-500 hover:text-[#FEAF00] transition-colors';
  const mobileLinkClass =
    'block px-3 py-4 rounded-md text-xs font-black uppercase tracking-widest text-slate-700 hover:text-[#FEAF00] hover:bg-[#F8F8F8] transition-all';

  return (
    <nav className="bg-white sticky top-0 z-50 border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          {/* Logo Section */}
          <Link to="/" className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-[#FEAF00] rounded-full"></div>
            <span className="font-black text-xl text-slate-800 uppercase tracking-tighter">
              CRUD <span className="text-slate-400 font-medium">OPERATIONS</span>
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-10">
            <Link to="/" className={linkClass}>
              Dashboard
            </Link>

            <SignedIn>
              {/* ✅ Inventory Link - Now Admin Only */}
              {isAdmin && (
                <Link to="/inventory" className={linkClass}>
                  Inventory
                </Link>
              )}

              <Link to="/boxes" className={linkClass}>
                Subs-Boxes
              </Link>

              {isAdmin && (
                <Link
                  to="/admin"
                  className="text-xs font-black uppercase tracking-widest text-[#FEAF00] bg-[#FEAF00]/10 px-4 py-2 rounded-lg border border-[#FEAF00]/20 hover:bg-[#FEAF00]/20 transition-all"
                >
                  Admin Panel
                </Link>
              )}

              {/* Cart Icon */}
              <Link
                to="/cart"
                className="relative group p-2 hover:bg-slate-50 rounded-full transition-all"
              >
                <svg
                  className="w-6 h-6 text-slate-600 group-hover:text-[#FEAF00] transition-colors"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-white animate-bounce">
                    {cartCount}
                  </span>
                )}
              </Link>

              <UserButton afterSignOutUrl="/" />
            </SignedIn>

            <SignedOut>
              <SignInButton mode="modal">
                <button className="bg-[#FEAF00] text-white px-8 py-3 rounded-lg text-xs font-black uppercase tracking-widest hover:bg-[#E59E00] transition-all active:scale-95">
                  Sign In
                </button>
              </SignInButton>
            </SignedOut>
          </div>

          {/* Mobile UI */}
          <div className="flex items-center md:hidden gap-4">
            <SignedIn>
              <Link to="/cart" className="relative p-2">
                <svg
                  className="h-6 w-6 text-slate-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 bg-red-500 text-white text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full border border-white">
                    {cartCount}
                  </span>
                )}
              </Link>
              <UserButton afterSignOutUrl="/" />
            </SignedIn>

            <button onClick={() => setIsOpen(!isOpen)} className="p-2 text-slate-500">
              <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                {isOpen ? <path d="M6 18L18 6M6 6l12 12" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-slate-100">
          <div className="px-4 pt-2 pb-6 space-y-1">
            <Link to="/" onClick={() => setIsOpen(false)} className={mobileLinkClass}>
              Dashboard
            </Link>
            <SignedIn>
              {/* ✅ Mobile Inventory Link - Now Admin Only */}
              {isAdmin && (
                <Link to="/inventory" onClick={() => setIsOpen(false)} className={mobileLinkClass}>
                  Inventory
                </Link>
              )}
              <Link to="/boxes" onClick={() => setIsOpen(false)} className={mobileLinkClass}>
                Subs-Boxes
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setIsOpen(false)}
                  className={`${mobileLinkClass} text-[#FEAF00] font-bold`}
                >
                  Admin Panel
                </Link>
              )}
            </SignedIn>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
