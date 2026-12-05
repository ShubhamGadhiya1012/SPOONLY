import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Mail, Phone, Trash2 } from 'lucide-react';
import contactService from '../../services/contactService';
import { getErrorMessage } from '../../services/api';
import Loader from '../../components/common/Loader';
import ConfirmModal from '../../components/modals/ConfirmModal';

export default function ContactDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    contactService.get(id)
      .then(async (c) => {
        setItem(c);
        if (!c.is_read) await contactService.update(id, { is_read: 1 }).catch(() => {});
      })
      .catch((e) => { toast.error(getErrorMessage(e)); navigate('/contacts'); });
  }, [id, navigate]);

  const remove = async () => {
    try {
      await contactService.remove(id);
      toast.success('Message deleted');
      navigate('/contacts');
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  if (!item) return <Loader />;

  return (
    <>
      <div className="page-head">
        <div>
          <Link to="/contacts" className="back-link"><ArrowLeft size={16} /> Back to messages</Link>
          <h1>{item.subject || 'Message from website'}</h1>
        </div>
        <div className="head-actions">
          <a className="btn btn-primary" href={`mailto:${item.email}?subject=Re: ${encodeURIComponent(item.subject || 'Your enquiry')}`}>
            <Mail size={16} /> Reply by email
          </a>
          <button className="btn btn-danger" onClick={() => setConfirm(true)}><Trash2 size={16} /> Delete</button>
        </div>
      </div>

      <div className="card narrow">
        <div className="detail-grid">
          <div><small>Name</small><p>{item.name}</p></div>
          <div><small>Email</small><p><a href={`mailto:${item.email}`}>{item.email}</a></p></div>
          <div><small>Phone</small><p>{item.phone ? <a href={`tel:${item.phone}`}><Phone size={13} /> {item.phone}</a> : '-'}</p></div>
          <div><small>Received</small><p>{new Date(item.created_at).toLocaleString('en-IN')}</p></div>
        </div>
        <hr />
        <small className="muted">Message</small>
        <p className="message-body">{item.message}</p>
      </div>

      <ConfirmModal open={confirm} message="Delete this message permanently?" onConfirm={remove} onCancel={() => setConfirm(false)} />
    </>
  );
}
