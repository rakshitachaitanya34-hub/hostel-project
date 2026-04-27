import { NavLink, useNavigate } from 'react-router-dom';
import {
  Building2, Users, Receipt, Droplets, UtensilsCrossed,
  LogOut, Settings, DoorOpen
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { logout } from '../api/index.js';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/',         icon: <Users className="w-4 h-4" />,           label: 'Students' },
  { to: '/refund',   icon: <Receipt className="w-4 h-4" />,         label: 'Refund',     stub: true },
  { to: '/water',    icon: <Droplets className="w-4 h-4" />,        label: 'Water Bill',  stub: true },
  { to: '/mess',     icon: <UtensilsCrossed className="w-4 h-4" />, label: 'Mess Bill',   stub: true },
  { to: '/gatepass', icon: <DoorOpen className="w-4 h-4" />,       label: 'Gatepass',    stub: true },
];

export default function Sidebar() {
  const { admin, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try { await logout(); } catch { /* ignore */ }
    signOut();
    navigate('/login');
    toast.success('Logged out successfully.');
  };

  return (
    <aside className="w-64 shrink-0 bg-sidebar flex flex-col h-full overflow-hidden">
      {/* Brand */}
      <div className="p-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center shadow-md">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">Rukminiyamma</p>
            <p className="text-purple-300 text-xs">Student Residence</p>
          </div>
        </div>
      </div>

      {/* Admin badge */}
      <div className="px-5 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white text-xs font-bold">
            {admin?.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div>
            <p className="text-white text-sm font-semibold">{admin?.name || 'Admin'}</p>
            <p className="text-purple-400 text-xs">Hostel Faculty</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-4 text-[10px] font-bold text-purple-500 uppercase tracking-widest mb-2">Menu</p>
        {navItems.map(({ to, icon, label, stub }) => (
          stub ? (
            <div
              key={to}
              className="sidebar-link opacity-50 cursor-not-allowed"
              title="Coming soon"
            >
              {icon}
              <span>{label}</span>
              <span className="ml-auto text-[9px] bg-purple-800 text-purple-300 px-1.5 py-0.5 rounded-full">Soon</span>
            </div>
          ) : (
            <NavLink
              key={to}
              to={to}
              end
              id={`nav-${label.toLowerCase().replace(/\s+/g, '-')}`}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              {icon}
              <span>{label}</span>
            </NavLink>
          )
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-3 pb-5 space-y-1 border-t border-white/10 pt-4">
        <div className="sidebar-link opacity-50 cursor-not-allowed" title="Coming soon">
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </div>
        <button
          id="sidebar-logout"
          onClick={handleLogout}
          className="sidebar-link w-full text-left text-red-400 hover:text-red-300 hover:bg-red-900/30"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
