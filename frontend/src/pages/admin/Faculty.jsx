import { FiUserCheck } from 'react-icons/fi';
import { departmentsApi, facultyApi } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import CrudManager from '../../components/CrudManager.jsx';

const designations = ['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer', 'Lab Instructor'];

const fields = [
  { name: 'name', label: 'Full Name', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'mobile', label: 'Mobile Number', type: 'tel', required: true, placeholder: '10 digits' },
  { name: 'department', label: 'Department', type: 'select', options: 'departments', required: true },
  { name: 'designation', label: 'Designation', type: 'select', options: designations, required: true },
  { name: 'qualification', label: 'Qualification', placeholder: 'e.g. Ph.D. Computer Science' },
  { name: 'experience', label: 'Experience (years)', type: 'number', min: 0, default: 0 },
];

const columns = [
  { label: 'Name', key: 'name' },
  { label: 'Department', render: (f) => <span className="badge-soft badge-purple">{f.department?.code || '—'}</span> },
  { label: 'Designation', key: 'designation' },
  { label: 'Email', key: 'email' },
  { label: 'Experience', render: (f) => `${f.experience || 0} yrs` },
];

export default function Faculty() {
  const { data: departments } = useFetch(() => departmentsApi.list(), []);
  const lookups = { departments: (departments || []).map((d) => ({ value: d._id, label: d.name })) };
  return <CrudManager title="Faculty" subtitle="Manage faculty members" icon={FiUserCheck} label="Faculty" api={facultyApi} fields={fields} columns={columns} lookups={lookups} />;
}
