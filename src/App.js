import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useUser, useAuth, SignIn, SignUp } from '@clerk/clerk-react';
import api from './api/axios';

// Import your components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute'; // New Import
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Boxes from './pages/Boxes';

const AxiosInterceptor = ({ children }) => {
  const { getToken } = useAuth();
  const { isLoaded, isSignedIn, user } = useUser(); // Get user details

  // --- USER SYNC LOGIC ---
  useEffect(() => {
    const syncUser = async () => {
      // Only sync if Clerk is ready and user is logged in
      if (isLoaded && isSignedIn && user) {
        try {
          // POST to your new user sync route
          await api.post('/users/sync', {
            clerkId: user.id,
            email: user.primaryEmailAddress?.emailAddress,
            firstName: user.firstName,
            lastName: user.lastName,
            photo: user.imageUrl,
          });
          console.log('User synchronized with MongoDB successfully');
        } catch (err) {
          console.error('Failed to sync user:', err);
        }
      }
    };

    syncUser();
  }, [isLoaded, isSignedIn, user]); // Runs whenever auth state changes

  useEffect(() => {
    const interceptor = api.interceptors.request.use(async (config) => {
      const token = await getToken();
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });
    return () => api.interceptors.request.eject(interceptor);
  }, [getToken]);

  return children;
};
// const AxiosInterceptor = ({ children }) => {
//   const { getToken } = useAuth();
//   useEffect(() => {
//     const interceptor = api.interceptors.request.use(async (config) => {
//       const token = await getToken();
//       if (token) config.headers.Authorization = `Bearer ${token}`;
//       return config;
//     });
//     return () => api.interceptors.request.eject(interceptor);
//   }, [getToken]);
//   return children;
// };

function App() {
  return (
    <Router>
      <AxiosInterceptor>
        <div className="min-h-screen bg-slate-50">
          <Toaster position="top-center" />

          <Routes>
            {/* --- PUBLIC AUTH ROUTES (No Navbar) --- */}
            <Route
              path="/sign-in/*"
              element={
                <div className="flex items-center justify-center min-h-screen">
                  <SignIn />
                </div>
              }
            />
            <Route
              path="/sign-up/*"
              element={
                <div className="flex items-center justify-center min-h-screen">
                  <SignUp />
                </div>
              }
            />

            {/* --- ALL PROTECTED ROUTES (Grouped) --- */}
            <Route
              element={
                <ProtectedRoute>
                  <Navbar /> {/* Navbar shows only for these routes */}
                  <Outlet /> {/* This renders the specific page (Dashboard, Inventory, etc.) */}
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<Dashboard />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/boxes" element={<Boxes />} />
            </Route>
          </Routes>
        </div>
      </AxiosInterceptor>
    </Router>
  );
}

export default App;

// import React, { useEffect } from 'react';
// import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// import { Toaster } from 'react-hot-toast';
// import { useAuth, SignIn, SignUp } from '@clerk/clerk-react';
// import api from './api/axios';

// // Import your components
// import Navbar from './components/Navbar';
// import ProtectedRoute from './components/ProtectedRoute'; // New Import
// import Dashboard from './pages/Dashboard';
// import Inventory from './pages/Inventory';
// import Boxes from './pages/Boxes';

// const AxiosInterceptor = ({ children }) => {
//   const { getToken } = useAuth();
//   useEffect(() => {
//     const interceptor = api.interceptors.request.use(async (config) => {
//       const token = await getToken();
//       if (token) config.headers.Authorization = `Bearer ${token}`;
//       return config;
//     });
//     return () => api.interceptors.request.eject(interceptor);
//   }, [getToken]);
//   return children;
// };

// function App() {
//   return (
//     <Router>
//       <AxiosInterceptor>
//         <div className="min-h-screen bg-slate-50">
//           <Toaster position="top-center" />
//           <Navbar />
//           <Routes>
//             <Route path="/" element={<Dashboard />} />
//             <Route
//               path="/inventory"
//               element={
//                 <ProtectedRoute>
//                   <Inventory />
//                 </ProtectedRoute>
//               }
//             />
//             <Route
//               path="/boxes"
//               element={
//                 <ProtectedRoute>
//                   <Boxes />
//                 </ProtectedRoute>
//               }
//             />
//             <Route path="/sign-in/*" element={<SignIn />} />
//             <Route path="/sign-up/*" element={<SignUp />} />
//           </Routes>
//         </div>
//       </AxiosInterceptor>
//     </Router>
//   );
// }

// export default App;
