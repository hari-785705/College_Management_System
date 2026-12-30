import React, { useState } from 'react';
import { FiMapPin, FiPhone, FiMail, FiSend } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../../services/api';
import PageTransition from '../../components/PageTransition';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/contact', form);
      toast.success(data.message || 'Enquiry submitted successfully!');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <section className="bg-brand-gradient text-white py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-300">Get In Touch</span>
          <h1 className="mt-2 text-4xl font-display font-extrabold">Contact & Admissions Enquiry</h1>
          <p className="mt-2 text-sky-100/85 max-w-xl">Reach out to our admissions desk, academic office, or campus helpdesk.</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2 space-y-5">
          {[
            { icon: FiMapPin, label: 'Campus Address', value: 'Knowledge Corridor, HITEC City, Hyderabad, Telangana 500081, India' },
            { icon: FiMail, label: 'Email Address', value: 'info@nitm.edu.in' },
            { icon: FiPhone, label: 'Phone Number', value: '+91 40 2345 6789' },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className="glass-card p-5 flex items-start gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-brand-blue to-brand-purple text-white">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{c.label}</p>
                  <p className="font-semibold text-navy-900 dark:text-white mt-0.5 text-sm">{c.value}</p>
                </div>
              </div>
            );
          })}

          <div className="glass-card overflow-hidden h-64">
            <iframe
              title="Nexora Institute Location"
              className="w-full h-full border-0"
              loading="lazy"
              src="https://www.openstreetmap.org/export/embed.html?bbox=78.3600%2C17.4350%2C78.4000%2C17.4600&layer=mapnik"
            />
          </div>
        </div>

        <div className="lg:col-span-3 glass-card p-8">
          <h2 className="text-2xl font-display font-bold text-navy-900 dark:text-white">Send us a Message</h2>
          <p className="text-sm text-slate-500 mt-1">All enquiries are stored in our MongoDB database and reviewed by the admissions team.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label-text">Full Name *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="Enter your name" />
              </div>
              <div>
                <label className="label-text">Email Address *</label>
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" placeholder="you@example.com" />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label-text">Phone Number</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" placeholder="10-digit mobile" />
              </div>
              <div>
                <label className="label-text">Subject *</label>
                <input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="input-field" placeholder="Admission / Fees / General" />
              </div>
            </div>
            <div>
              <label className="label-text">Message *</label>
              <textarea required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="input-field resize-none" placeholder="Write your query in detail..." />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary px-7 py-3">
              <FiSend className="w-4 h-4" /> {submitting ? 'Submitting...' : 'Submit Enquiry'}
            </button>
          </form>
        </div>
      </section>
    </PageTransition>
  );
}
