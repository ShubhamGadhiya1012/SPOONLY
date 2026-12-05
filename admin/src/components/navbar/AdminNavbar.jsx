import { useNavigate } from 'react-router-dom';
import { LogOut, Menu, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminNavbar({ onMenu }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="admin-navbar">
      <button className="icon-btn menu-btn" onClick={onMenu}><Menu size={20} /></button>
      <div className="navbar-right">
        <a className="btn btn-light btn-sm" href={import.meta.env.DEV ? 'http://localhost:5173' : '/'} target="_blank" rel="noreferrer">
          <ExternalLink size={14} /> View website
        </a>
        <div className="user-chip">
          <span className="avatar">{(admin?.name || 'A').charAt(0).toUpperCase()}</span>
          <div>
            <strong>{admin?.name || 'Admin'}</strong>
            <small>{admin?.email}</small>
          </div>
        </div>
        <button className="icon-btn" onClick={handleLogout} title="Logout"><LogOut size={18} /></button>
      </div>
    </header>
  );
}
