import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Package, Newspaper, Inbox, FileText, Users, MessageSquareQuote, Image, Tags } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';
import { useAuth } from '../../context/AuthContext';
import { assetUrl, formatDate, formatPrice } from '../../utils/helpers';

export default function Dashboard() {
  const { admin } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState('');

  useEffect(() => {
    api.get('/dashboard/stats')
      .then((r) => setData(r.data.data))
      .catch((e) => { setFailed(getErrorMessage(e)); toast.error(getErrorMessage(e)); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading dashboard…" />;
  if (failed) return <div className="card"><div className="alert error">{failed}</div></div>;

  const c = data.counts;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Hello, {admin?.name?.split(' ')[0] || 'Admin'} 👋</h1>
          <p className="muted">Here is what is happening on your website.</p>
        </div>
        <Link to="/products/create" className="btn btn-primary">+ Add Product</Link>
      </div>

      <div className="stat-grid">
        <StatCard icon={Package} label="Products" value={c.products} to="/products" color="orange" />
        <StatCard icon={Tags} label="Categories" value={c.categories} to="/categories" color="teal" />
        <StatCard icon={Newspaper} label="Blog posts" value={c.blogs} to="/blogs" color="teal" />
        <StatCard icon={Inbox} label={`Messages (${data.unreadContacts} new)`} value={c.contacts} to="/contacts" color="orange" />
        <StatCard icon={FileText} label="Pages" value={c.pages} to="/pages" color="green" />
        <StatCard icon={MessageSquareQuote} label="Testimonials" value={c.testimonials} to="/testimonials" color="teal" />
        <StatCard icon={Users} label="Team members" value={c.team} to="/team" color="teal" />
        <StatCard icon={Image} label="Media files" value={c.media} to="/media" color="green" />
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-head"><h3>Recent messages</h3><Link to="/contacts">View all</Link></div>
          {data.recentContacts.length === 0 && <p className="muted">No messages yet.</p>}
          <ul className="list">
            {data.recentContacts.map((m) => (
              <li key={m.id}>
                <Link to={`/contacts/${m.id}`}>
                  <div>
                    <strong>{m.name}</strong>
                    <small>{m.subject || m.email}</small>
                  </div>
                  <span className={`badge ${m.is_read ? 'gray' : 'orange'}`}>{m.is_read ? formatDate(m.created_at) : 'New'}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <div className="card-head"><h3>Latest products</h3><Link to="/products">View all</Link></div>
          {data.recentProducts.length === 0 && <p className="muted">No products yet.</p>}
          <ul className="list">
            {data.recentProducts.map((p) => (
              <li key={p.id}>
                <Link to={`/products/${p.id}/edit`}>
                  <div className="row-gap">
                    {p.image ? <img className="thumb" src={assetUrl(p.image)} alt="" /> : <span className="thumb placeholder" />}
                    <div><strong>{p.name}</strong><small>{formatPrice(p.price)}</small></div>
                  </div>
                  <span className={`badge ${p.status === 'active' ? 'green' : 'gray'}`}>{p.status}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
