export const YEARS = [1, 2, 3, 4];
export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
export const GENDERS = ['Male', 'Female', 'Other'];

export const COLLEGE = {
  name: 'Smart College of Engineering',
  short: 'SCE',
  tagline: 'Empowering Minds, Engineering the Future',
  email: 'info@smartcollege.edu',
  phone: '+91 98765 43210',
  address: 'Smart Campus, Knowledge Park, Hyderabad, Telangana 500081',
};

export const HERO_IMG =
  'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1800&q=80';

export const todayStr = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD

export const avatarFor = (student) =>
  student?.photo ||
  `https://ui-avatars.com/api/?background=6d28d9&color=fff&bold=true&name=${encodeURIComponent(student?.fullName || 'Student')}`;

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—';
