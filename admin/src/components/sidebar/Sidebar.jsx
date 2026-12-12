import { NavLink } from 'react-router-dom';
import { getLogo } from '../../utils/helpers';
import {
  LayoutDashboard, FileText, Package, Tags, Newspaper, MessageSquareQuote, Users, Inbox,
  Image, Menu as MenuIcon, Search, Settings, Phone, Share2, X, Palette, Home, Award, LayoutList,
} from 'lucide-react';

const groups = [
  { items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true }] },
  {
    title: 'Catalog',
    items: [
      { to: '/products', label: 'Products', icon: Package },
      { to: '/categories', label: 'Categories', icon: Tags },
    ],
  },
  {
    title: 'Content',
    items: [
      { to: '/pages', label: 'Pages', icon: FileText },
      { to: '/blogs', label: 'Blogs', icon: Newspaper },
      { to: '/menus', label: 'Menus', icon: MenuIcon },
      { to: '/media', label: 'Media Library', icon: Image },
    ],
  },
  {
    title: 'People',
    items: [
      { to: '/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
      { to: '/item-details', label: 'Item Details', icon: LayoutList },
      { to: '/certifications', label: 'Certifications', icon: Award },
      { to: '/contacts', label: 'Contact Messages', icon: Inbox },
    ],
  },
  {
    title: 'Settings',
    items: [
      { to: '/settings/theme', label: 'Theme & Fonts', icon: Palette },
      { to: '/settings/home', label: 'Home Page', icon: Home },
      { to: '/settings/general', label: 'General & Logo', icon: Settings },
      { to: '/settings/contact', label: 'Contact Info', icon: Phone },
      { to: '/settings/social', label: 'Social Links', icon: Share2 },
      { to: '/seo', label: 'SEO', icon: Search },
    ],
  },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      <div className={`sidebar-overlay ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <img src={getLogo()} alt="Spoonly" />
          <button className="sidebar-close icon-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <nav>
          {groups.map((g, i) => (
            <div className="nav-group" key={i}>
              {g.title && <p className="nav-title">{g.title}</p>}
              {g.items.map(({ to, label, icon: Icon, end }) => (
                <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <Icon size={16} /> {label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
