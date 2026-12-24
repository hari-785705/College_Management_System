import { FiLayers } from 'react-icons/fi';
import { departmentsApi } from '../../services/api';
import CrudManager from '../../components/CrudManager.jsx';

const fields = [
  { name: 'name', label: 'Department Name', required: true },
  { name: 'code', label: 'Code', required: true, placeholder: 'e.g. CSE' },
  { name: 'hod', label: 'Head of Department' },
  { name: 'description', label: 'Description', type: 'textarea', col: 12 },
];

const columns = [
  { label: 'Code', render: (d) => <span className="badge-soft badge-purple">{d.code}</span> },
  { label: 'Department', key: 'name' },
  { label: 'Head of Department', render: (d) => d.hod || '—' },
];

export default function Departments() {
  return <CrudManager title="Departments" subtitle="Manage academic departments" icon={FiLayers} label="Department" api={departmentsApi} fields={fields} columns={columns} />;
}
