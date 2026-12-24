import { FiBell } from 'react-icons/fi';
import { announcementsApi } from '../../services/api';
import { formatDate } from '../../constants';
import CrudManager from '../../components/CrudManager.jsx';

const fields = [
  { name: 'title', label: 'Title', required: true, col: 12 },
  { name: 'message', label: 'Message', type: 'textarea', required: true, col: 12 },
  { name: 'type', label: 'Type', type: 'select', options: [{ value: 'announcement', label: 'Announcement' }, { value: 'event', label: 'Event' }], required: true, default: 'announcement' },
  { name: 'eventDate', label: 'Event Date (for events)', type: 'date' },
  { name: 'isActive', label: 'Visible on website', type: 'checkbox', help: 'Show on the public home page', default: true },
];

const columns = [
  { label: 'Title', render: (a) => <div><div className="fw-semibold">{a.title}</div><small className="text-muted">{a.message.slice(0, 70)}{a.message.length > 70 ? '…' : ''}</small></div> },
  { label: 'Type', render: (a) => <span className={`badge-soft ${a.type === 'event' ? 'badge-blue' : 'badge-purple'}`}>{a.type}</span> },
  { label: 'Event Date', render: (a) => (a.eventDate ? formatDate(a.eventDate) : '—') },
  { label: 'Status', render: (a) => <span className={`badge-soft ${a.isActive ? 'badge-green' : 'badge-gray'}`}>{a.isActive ? 'Visible' : 'Hidden'}</span> },
  { label: 'Posted', render: (a) => formatDate(a.createdAt) },
];

export default function Announcements() {
  return <CrudManager title="Announcements" subtitle="Post news and upcoming events" icon={FiBell} label="Announcement" api={announcementsApi} fields={fields} columns={columns} />;
}
