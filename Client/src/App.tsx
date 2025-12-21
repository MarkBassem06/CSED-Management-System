import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react'; 
import apiRequest from './apiRequest/apiRequest';   
import { useAuth } from './contexts/AuthContext';

import Home from './Pages/Home';
import Levels from './Pages/Levels';
import Courses from './Pages/Courses';
import MyProgress from './Pages/MyProgress';
import NotFound from './Pages/NotFound';
import Login from './Pages/Login';
import Register from './Pages/Register';
import CourseDetails from './components/CourseDetails'
import ProtectedRoute from './components/ProtectedRoute'
import PublicRoute from './components/PublicRoute'
// --- IMPORT THE NEW MODAL ---
import EditProfileModal from './components/EditProfileModal'; 

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout: authLogout } = useAuth();
  const currentPath = location.pathname;

  // --- STATE FOR USER & DROPDOWN ---
  const [user, setUser] = useState<any>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  // --- STATE FOR EDIT PROFILE MODAL ---
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement>(null);

  // --- 1. FETCH USER DATA FOR NAVBAR ---
  const fetchUserForNavbar = async () => {
    const userId = localStorage.getItem("user");
    if (userId) {
      try {
        const response = await apiRequest.get(`/users/dashboard/${userId}`);
        setUser(response.data.user);
      } catch (error) {
        console.error("Failed to fetch navbar user data", error);
      }
    }
  };

  useEffect(() => {
    fetchUserForNavbar();
  }, [location.pathname]);

  // --- 2. HANDLE CLICK OUTSIDE TO CLOSE DROPDOWN ---
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- 3. LOGOUT HANDLER ---
  const handleLogout = () => {
    authLogout(); // Call AuthContext logout to clear userId state
    localStorage.removeItem("user");
    localStorage.removeItem("isAdmin");
    setUser(null);
    setIsProfileOpen(false);
    navigate('/login');
  };

  const isActive = (path: string) => 
    currentPath === path || (path !== '/' && currentPath.startsWith(path));
  const isAuthPage = currentPath === '/login' || currentPath === '/register';

  const formatName = (name: string) => {
    if (!name) return "User";
    return name.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <div className="min-h-screen bg-background-dark font-sans text-text-dark">
      
      {!isAuthPage && (
      <nav className="flex flex-wrap items-center justify-between px-4 md:px-6 py-4 border-b border-white/5 bg-background-dark sticky top-0 z-50 gap-y-4 gap-x-4">
        
        {/* 1. Logo */}
        <div className="flex items-center gap-3 order-1">
          <div className="w-10 h-10 bg-linear-to-br from-fuchsia-600 to-violet-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-fuchsia-500/20 shrink-0">
            <i className="fa-solid fa-graduation-cap text-lg"></i>
          </div>
          <div >
            <h1 className="text-lg font-bold text-white ">CSE Portal</h1>
            <p className="text-[11px] text-text-muted-dark font-medium hidden sm:block">Computer & Systems Eng.</p>
          </div>
        </div>

        {/* 2. Actions: Bell & Profile */}
        <div className="flex items-center gap-3 order-2 md:order-4">
            
           <button className="relative w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 text-text-muted-dark hover:text-white transition-colors cursor-pointer">
            <i className="fa-regular fa-bell text-lg"></i>
            <span className="absolute top-2 right-2.5 w-2 h-2 bg-error rounded-full border-2 border-background-dark"></span>
          </button>
          
          {/* --- USER PROFILE DROPDOWN --- */}
          <div className="relative" ref={dropdownRef}>
            
            <button 
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer overflow-hidden ${
                isProfileOpen 
                  ? 'border-primary-dark text-white bg-white/10' 
                  : 'bg-surface-dark border-white/10 text-text-muted-dark hover:text-white hover:border-primary-dark/50'
              }`}
            >
               {user?.avatar ? (
                 <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
               ) : (
                 <i className="fa-regular fa-user text-sm"></i>
               )}
            </button>

            {/* Dropdown Menu */}
            {isProfileOpen && (
              <div className="absolute right-0 mt-3 w-72 bg-[#1e1e1e] border border-white/10 rounded-xl shadow-2xl shadow-black/50 overflow-hidden animate-fade-in z-50">
                
                {/* Header Section */}
                {user ? (
                  <div className="p-4 border-b border-white/5 flex gap-3 items-start">
                    <div className="w-10 h-10 rounded-full bg-linear-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center text-white text-lg font-bold shrink-0 overflow-hidden">
                       {user.avatar ? (
                         <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                       ) : (
                         user.username.charAt(0).toUpperCase()
                       )}
                    </div>
                    <div className="overflow-hidden">
                      <h4 className="text-white font-semibold truncate">{formatName(user.username)}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-text-muted-dark bg-white/5 px-2 py-0.5 rounded">
                          Level {user.level}
                        </span>
                        {user.isAdmin && (
                          <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                            ADMIN
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 text-center">
                    <p className="text-sm text-text-muted-dark">Not logged in</p>
                    <Link to="/login" onClick={() => setIsProfileOpen(false)} className="text-primary-dark text-sm hover:underline mt-1 block">Log in now</Link>
                  </div>
                )}

                {/* Menu Items */}
                <div className="p-2">
                  <Link 
                    to="/myprogress" 
                    onClick={() => setIsProfileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm text-text-muted-dark hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                  >
                    <i className="fa-solid fa-chart-line w-5 text-center"></i>
                    Your Progress
                  </Link>

                  {/* --- NEW EDIT PROFILE BUTTON --- */}
                  <button 
                    onClick={() => {
                      setIsProfileOpen(false); // Close dropdown
                      setIsEditProfileOpen(true); // Open Modal
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-text-muted-dark hover:text-white hover:bg-white/5 rounded-lg transition-colors text-left"
                  >
                    <i className="fa-solid fa-user-pen w-5 text-center"></i>
                    Edit Profile
                  </button>
                  
                  {user?.isAdmin && (
                    <Link 
                      to="/admin/dashboard"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 text-sm text-text-muted-dark hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                    >
                      <i className="fa-solid fa-shield-halved w-5 text-center"></i>
                      Admin Dashboard
                    </Link>
                  )}

                  <div className="h-px bg-white/5 my-1 mx-2"></div>

                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-lg transition-colors text-left"
                  >
                    <i className="fa-solid fa-arrow-right-from-bracket w-5 text-center"></i>
                    Log Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ... Search Bar and Nav Links ... (No changes here) */}
        <div className="relative group order-3 md:order-3 w-full md:w-auto">
          <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-text-muted-dark group-focus-within:text-primary-dark transition-colors text-xs"></i>
          <input 
            type="text" 
            placeholder="Search courses..." 
            className="w-full md:w-64 bg-input-dark border border-transparent focus:border-primary-dark/50 focus:bg-surface-dark outline-none text-sm text-white rounded-lg pl-9 pr-4 py-2.5 transition-all placeholder:text-gray-600 shadow-sm"
          />
        </div>

        <div className="flex items-center gap-2 order-4 md:order-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
          <Link to="/" className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 shrink-0 ${isActive('/') ? 'bg-primary-dark text-white shadow-md shadow-violet-500/10' : 'text-text-muted-dark hover:text-white hover:bg-white/5'}`}>
            <i className="fa-solid fa-house"></i> <span>Home</span>
          </Link>
          <Link to="/levels" className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 shrink-0 ${isActive('/levels') ? 'bg-primary-dark text-white shadow-md shadow-violet-500/10' : 'text-text-muted-dark hover:text-white hover:bg-white/5'}`}>
            <i className="fa-solid fa-layer-group"></i> <span>Levels</span>
          </Link>
          <Link to="/courses" className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 shrink-0 ${isActive('/courses') ? 'bg-primary-dark text-white shadow-md shadow-violet-500/10' : 'text-text-muted-dark hover:text-white hover:bg-white/5'}`}>
            <i className="fa-solid fa-book-open"></i> <span>Courses</span>
          </Link>
          <Link to="/myprogress" className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 shrink-0 ${isActive('/myprogress') ? 'bg-primary-dark text-white shadow-md shadow-violet-500/10' : 'text-text-muted-dark hover:text-white hover:bg-white/5'}`}>
            <i className="fa-solid fa-chart-line"></i> <span>My Progress</span>
          </Link>
        </div>
      </nav>
      )}

      {/* Main Page Content */}
      <div className={`${!isAuthPage ? 'p-4 md:p-6 max-w-7xl mx-auto' : ''}`}>
        <Routes>
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/levels" element={<ProtectedRoute><Levels /></ProtectedRoute>} />
          <Route path="/courses" element={<ProtectedRoute><Courses /></ProtectedRoute>} />
          <Route path="/courses/:courseId" element={<ProtectedRoute><CourseDetails /></ProtectedRoute>} />
          <Route path="/myprogress" element={<ProtectedRoute><MyProgress /></ProtectedRoute>} />
          <Route path="/*" element={<NotFound />} />
        </Routes>
      </div>

      {/* --- RENDER THE MODAL --- */}
      <EditProfileModal 
        isOpen={isEditProfileOpen} 
        onClose={() => setIsEditProfileOpen(false)}
        user={user}
        onUpdateSuccess={fetchUserForNavbar} // Refresh data on success
      />

    </div>
  )
}

export default App