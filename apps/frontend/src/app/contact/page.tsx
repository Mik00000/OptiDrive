"use client";

import { useState } from 'react';
import { toast } from 'react-toastify';
import { PublicPage } from '@/components/PublicPage';
import { FIELD, PRIMARY_LINK, TEXT_LINK } from '@/lib/public-styles';

const TOPICS = [
  { value: 'Support', label: 'Technical support' },
  { value: 'Billing', label: 'Billing and plan limits' },
  { value: 'Enterprise', label: 'Enterprise plan' },
  { value: 'General', label: 'Something else' },
];

const LABEL = 'flex flex-col gap-2 text-base font-semibold text-text-light';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    topic: 'Support',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('/api/public/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSubmitted(true);
        setFormData({ name: '', email: '', topic: 'Support', message: '' });
      } else {
        toast.error(data.error || 'Failed to send message. Please try again.');
      }
    } catch (err) {
      console.error(err);
      toast.error('An error occurred. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicPage title="Contact" lead="Ask about the API, plans, custom domains or your own storage.">
      <div className="mt-12 max-w-2xl md:mt-16">
        {submitted ? (
          <div role="status" className="border-t border-text-light pt-8">
            <h2 className="text-2xl font-semibold text-text-light">Your message was sent</h2>
            <p className="mt-2 text-lg leading-relaxed">The reply will come to the email address you entered.</p>
            <button type="button" onClick={() => setSubmitted(false)} className={`${TEXT_LINK} mt-4 cursor-pointer`}>
              Write another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <label className={LABEL}>
                Name
                <input required autoComplete="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className={`${FIELD} font-normal`} />
              </label>
              <label className={LABEL}>
                Email
                <input required type="email" autoComplete="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className={`${FIELD} font-normal`} />
              </label>
            </div>
            <label className={LABEL}>
              Topic
              <select value={formData.topic} onChange={(e) => setFormData({ ...formData, topic: e.target.value })} className={`${FIELD} h-[50px] cursor-pointer font-normal`}>
                {TOPICS.map((topic) => (
                  <option key={topic.value} value={topic.value}>{topic.label}</option>
                ))}
              </select>
            </label>
            <label className={LABEL}>
              Message
              <textarea required rows={6} value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} className={`${FIELD} resize-y font-normal`} />
            </label>
            <button type="submit" disabled={loading} className={`${PRIMARY_LINK} cursor-pointer self-start disabled:cursor-default disabled:opacity-60`}>
              {loading ? 'Sending…' : 'Send message'}
            </button>
          </form>
        )}
      </div>
    </PublicPage>
  );
}
