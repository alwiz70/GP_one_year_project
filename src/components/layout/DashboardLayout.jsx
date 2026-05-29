import React, { useState } from 'react';
import { LayoutDashboard, Users, FileText, CreditCard, BarChart, Settings, LogOut, PlusCircle, MessageSquare, Building, ShieldCheck, Menu, Calendar, Home, Mail, Bell, X } from 'lucide-react';
import SidebarItem from '../ui/SidebarItem';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AnimatePresence, motion } from 'framer-motion';

const DashboardLayout = ({ role = 'admin', children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();
  const currentPath = location.pathname;
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const adminMenu = [
    { id: 'dashboard', path: '/dashboard/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'users', path: '/dashboard/admin/users', icon: Users, label: 'User Management' },
    { id: 'properties', path: '/dashboard/admin/properties', icon: Building, label: 'Property Management' },
    { id: 'messages', path: '/dashboard/admin/messages', icon: Mail, label: 'Messages' },
    { id: 'analytics', path: '/dashboard/admin/analytics', icon: BarChart, label: 'Analytics & Reports' }
  ];

  const ownerMenu = [
    { id: 'dashboard', path: '/dashboard/seller', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'my-properties', path: '/dashboard/seller/my-properties', icon: Building, label: 'My Properties' },
    { id: 'add-property', path: '/dashboard/seller/add-property', icon: PlusCircle, label: 'Add Property' },
    { id: 'inquiries', path: '/dashboard/seller/inquiries', icon: MessageSquare, label: 'Inquiries' },
    { id: 'analytics', path: '/dashboard/seller/analytics', icon: BarChart, label: 'Analytics' },
    { id: 'payments', path: '/dashboard/seller/payments', icon: CreditCard, label: 'Payments & Revenue' },
    { id: 'bookings', path: '/dashboard/seller/bookings', icon: Calendar, label: 'Bookings' }
  ];

  const menu = role === 'admin' ? adminMenu : ownerMenu;

  const activeItem = menu.find(item => {
    if (item.id === 'dashboard') return currentPath === item.path || currentPath === item.path + '/';
    return currentPath.startsWith(item.path);
  }) || menu[0];

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans relative overflow-hidden">
      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm" 
              onClick={() => setIsMobileMenuOpen(false)}
            />
            {/* Drawer Content */}
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative flex flex-col w-64 max-w-xs bg-white h-full shadow-2xl border-r border-gray-200 z-50"
            >
              <div className="p-4 flex items-center justify-between border-b border-gray-100 bg-gray-50">
                <div className="flex items-center gap-2">
                  <Settings className="text-[#06cc50] w-5 h-5" />
                  <h2 className="text-base font-bold text-gray-800">{role === 'admin' ? 'Admin Panel' : 'Seller Panel'}</h2>
                </div>
                <button 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 hover:bg-gray-200 rounded-lg text-gray-600 transition"
                >
                  <X size={18} />
                </button>
              </div>
              <nav className="flex-grow py-4 space-y-1 overflow-y-auto">
                {menu.map((item) => (
                  <SidebarItem
                    key={item.id}
                    icon={item.icon}
                    label={item.label}
                    active={item.id === 'dashboard' ? currentPath === item.path : currentPath.startsWith(item.path)}
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      navigate(item.path);
                    }}
                  />
                ))}
                <div className="pt-4 mt-4 border-t border-gray-100 px-4 pb-4 space-y-2">
                  <button 
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      navigate('/');
                    }} 
                    className="flex items-center space-x-3 px-4 py-3 w-full text-left font-semibold hover:bg-gray-100 rounded-lg transition-colors text-gray-700 text-sm"
                  >
                    <Home size={18} />
                    <span>Go to Website</span>
                  </button>
                  <button 
                    onClick={async () => { 
                      setIsMobileMenuOpen(false);
                      await signOut(); 
                      navigate('/'); 
                    }} 
                    className="flex items-center space-x-3 px-4 py-3 w-full text-left font-semibold hover:bg-red-50 rounded-lg transition-colors text-red-500 hover:text-red-700 text-sm"
                  >
                    <LogOut size={18} />
                    <span>Logout</span>
                  </button>
                </div>
              </nav>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <aside className="w-64 bg-white border-r border-gray-200 text-gray-800 flex-shrink-0 hidden md:flex flex-col shadow-lg z-20">
        <div className="p-4 flex items-center justify-between border-b border-gray-100 bg-gray-50">
          <div className="flex items-center gap-2">
            <Settings className="text-[#06cc50] w-5 h-5 animate-spin-slow" />
            <h2 className="text-lg font-bold tracking-wide text-gray-800">{role === 'admin' ? 'Admin Panel' : 'Seller Panel'}</h2>
          </div>
          <div className="bg-gray-200/50 p-1 rounded hover:bg-gray-200 cursor-pointer">
            <Menu size={20} className="text-gray-600" />
          </div>
        </div>
        <nav className="flex-grow py-4 space-y-1">
          {menu.map((item) => (
            <SidebarItem
              key={item.id}
              icon={item.icon}
              label={item.label}
              active={item.id === 'dashboard' ? currentPath === item.path : currentPath.startsWith(item.path)}
              onClick={() => navigate(item.path)}
            />
          ))}
          <div className="mt-auto pt-4 border-t border-gray-100 px-4 pb-4 space-y-2">
            <button onClick={() => navigate('/')} className="flex items-center space-x-3 px-4 py-3 w-full text-left font-medium hover:bg-gray-100 rounded-lg transition-colors text-gray-700 hover:text-gray-900">
              <Home size={20} />
              <span>Go to Website</span>
            </button>
            <button onClick={async () => { await signOut(); navigate('/'); }} className="flex items-center space-x-3 px-4 py-3 w-full text-left font-medium hover:bg-red-50 rounded-lg transition-colors text-red-500 hover:text-red-700">
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </div>
        </nav>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-gray-50">
        <header className="bg-white shadow-sm px-4 md:px-8 py-4 md:py-5 flex justify-between items-center z-10 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 hover:bg-gray-100 rounded-lg text-gray-600 md:hidden transition active:scale-95"
            >
              <Menu size={22} />
            </button>
            <h2 className="text-gray-800 font-bold text-lg md:text-2xl capitalize text-primary truncate max-w-[150px] md:max-w-none">
              {activeItem.label}
            </h2>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <div className="flex items-center gap-1">
              <button
                onClick={() => navigate('/')}
                title="Go to Website"
                className="p-2 hover:bg-gray-100 text-gray-600 rounded-full transition active:scale-95"
              >
                <Home size={18} />
              </button>
              <button
                onClick={async () => { await signOut(); navigate('/'); }}
                title="Logout"
                className="p-2 hover:bg-red-50 text-red-500 hover:text-red-700 rounded-full transition active:scale-95"
              >
                <LogOut size={18} />
              </button>
            </div>

            <Link to="/profile" className="flex items-center gap-2 md:gap-4 hover:bg-gray-50 p-1.5 md:p-2 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-gray-200">
              <div className="hidden sm:flex flex-col items-end mr-1">
                <span className="text-xs md:text-sm font-bold text-gray-800 truncate max-w-[100px]">{user?.user_metadata?.full_name || (role === 'admin' ? 'Administrator' : 'Property Seller')}</span>
                <span className="text-[10px] md:text-xs text-gray-500 truncate max-w-[100px]">{user?.email || ''}</span>
              </div>
              <div className="w-8 h-8 md:w-10 h-10 rounded-full bg-gradient-to-r from-[#06cc50] to-green-500 text-white flex items-center justify-center text-xs md:text-sm font-bold shadow-md border-2 border-white ring-2 ring-green-100 uppercase">
                {user?.user_metadata?.full_name ? user.user_metadata.full_name.substring(0, 2) : (role === 'admin' ? 'AD' : 'PO')}
              </div>
            </Link>
          </div>
        </header>
        <div className="p-8 overflow-y-auto flex-1 scroll-smooth">
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
