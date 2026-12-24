import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiClock, FiMail, FiMapPin, FiPhone, FiSend } from 'react-icons/fi';
import { COLLEGE } from '../constants';
import { contactApi, errMsg } from '../services/api';
import { Spinner } from '../components/Loader.jsx';

export default function Contact() {
  const [params] = useSearchParams();
  const admission = params.get('type') === 'admission';
  const initial = { name: '', email: '', phone: '', subject: admission ? 'Admission Enquiry' : '', message: '' };
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address';
    if (form.phone && !/^[0-9]{10}$/.test(form.phone)) e.phone = 'Phone must be 10 digits';
    if (!form.subject) e.subject = 'Please choose a subject';
    if (form.message.trim().length < 10) e.message = 'Message must be at least 10 characters';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setSending(true);
    try {
      const res = await contactApi.send(form);
      toast.success(res.message);
      setForm(initial);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSending(false);
    }
  };

  const info = [
    { icon: FiMapPin, title: 'Address', text: COLLEGE.address },
    { icon: FiPhone, title: 'Phone', text: COLLEGE.phone },
    { icon: FiMail, title: 'Email', text: COLLEGE.email },
    { icon: FiClock, title: 'Office Hours', text: 'Mon - Sat, 9:00 AM - 5:00 PM' },
  ];

  const err = (k) => errors[k] && <div className="invalid-feedback d-block">{errors[k]}</div>;

  return (
    <>
      <div className="page-hero"><div className="container"><h1>Contact Us</h1><p className="mb-0 opacity-75">{admission ? 'Start your admission enquiry' : "We'd love to hear from you"}</p></div></div>
      <div className="container pb-5">
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="row g-3">
              {info.map((i) => (
                <div className="col-12" key={i.title}>
                  <div className="glass card-glass d-flex gap-3 align-items-center py-3">
                    <div className="icon-bubble mb-0 flex-shrink-0"><i.icon /></div>
                    <div><h6 className="mb-0">{i.title}</h6><small className="text-muted">{i.text}</small></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="col-lg-7">
            <form className="glass p-4" onSubmit={submit} noValidate>
              <h4 className="mb-3">Send us a message</h4>
              <div className="row g-3">
                <div className="col-md-6"><label className="form-label">Name *</label><input className={`form-control ${errors.name ? 'is-invalid' : ''}`} value={form.name} onChange={(e) => set('name', e.target.value)} />{err('name')}</div>
                <div className="col-md-6"><label className="form-label">Email *</label><input type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} value={form.email} onChange={(e) => set('email', e.target.value)} />{err('email')}</div>
                <div className="col-md-6"><label className="form-label">Phone</label><input className={`form-control ${errors.phone ? 'is-invalid' : ''}`} value={form.phone} onChange={(e) => set('phone', e.target.value)} />{err('phone')}</div>
                <div className="col-md-6">
                  <label className="form-label">Subject *</label>
                  <select className={`form-select ${errors.subject ? 'is-invalid' : ''}`} value={form.subject} onChange={(e) => set('subject', e.target.value)}>
                    <option value="">Select subject</option>
                    <option>Admission Enquiry</option>
                    <option>Course Information</option>
                    <option>Fee Details</option>
                    <option>General Enquiry</option>
                  </select>
                  {err('subject')}
                </div>
                <div className="col-12"><label className="form-label">Message *</label><textarea rows={5} className={`form-control ${errors.message ? 'is-invalid' : ''}`} value={form.message} onChange={(e) => set('message', e.target.value)} />{err('message')}</div>
                <div className="col-12"><button className="btn btn-gradient px-4" disabled={sending}>{sending ? <Spinner /> : <><FiSend className="me-2" />Send Message</>}</button></div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
