import { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserButton, SignedIn, SignedOut, SignInButton } from '@clerk/clerk-react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  // Common Nav Link Styles - Updated to Figma Slate and Gold hover
  const linkClass =
    'text-xs font-black uppercase tracking-widest text-slate-500 hover:text-[#FEAF00] transition-colors';
  const mobileLinkClass =
    'block px-3 py-4 rounded-md text-xs font-black uppercase tracking-widest text-slate-700 hover:text-[#FEAF00] hover:bg-[#F8F8F8] transition-all';

  return (
    <nav className="bg-white sticky top-0 z-50 border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          {' '}
          {/* Increased height for premium feel */}
          {/* Logo Section - Matching Figma "CRUD OPERATIONS" style */}
          <Link to="/" className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-[#FEAF00] rounded-full"></div> {/* Figma Vertical Line */}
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
              <Link to="/inventory" className={linkClass}>
                Inventory
              </Link>
              <Link to="/boxes" className={linkClass}>
                Subs-Boxes
              </Link>
              {/* Customizing UserButton to match gold theme */}
              <UserButton
                afterSignOutUrl="/"
                appearance={{
                  elements: {
                    userButtonAvatarBox:
                      'border-2 border-[#FEAF00]/20 hover:border-[#FEAF00] transition-all',
                  },
                }}
              />
            </SignedIn>

            <SignedOut>
              <SignInButton mode="modal">
                <button className="bg-[#FEAF00] text-white px-8 py-3 rounded-lg text-xs font-black uppercase tracking-widest hover:bg-[#E59E00] transition-all shadow-md shadow-[#FEAF00]/20 active:scale-95">
                  Sign In
                </button>
              </SignInButton>
            </SignedOut>
          </div>
          {/* Mobile Toggle */}
          <div className="flex items-center md:hidden gap-4">
            <SignedIn>
              <UserButton afterSignOutUrl="/" />
            </SignedIn>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-slate-500 hover:text-[#FEAF00] transition-colors"
            >
              <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                {isOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 animate-in slide-in-from-top duration-300">
          <div className="px-4 pt-2 pb-6 space-y-1">
            <Link to="/" onClick={() => setIsOpen(false)} className={mobileLinkClass}>
              Dashboard
            </Link>

            <SignedIn>
              <Link to="/inventory" onClick={() => setIsOpen(false)} className={mobileLinkClass}>
                Inventory
              </Link>
              <Link to="/boxes" onClick={() => setIsOpen(false)} className={mobileLinkClass}>
                Subs-Boxes
              </Link>
            </SignedIn>

            <SignedOut>
              <div className="pt-4">
                <SignInButton mode="modal">
                  <button className="w-full bg-[#FEAF00] text-white py-4 rounded-xl font-black uppercase tracking-widest text-xs shadow-lg shadow-[#FEAF00]/20">
                    Sign In to Manage
                  </button>
                </SignInButton>
              </div>
            </SignedOut>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
