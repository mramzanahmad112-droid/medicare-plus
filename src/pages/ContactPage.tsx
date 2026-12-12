import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';

interface ContactPageProps {
  user: User | null;
  onSignIn: () => Promise<void>;
  onSendMessage: (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => Promise<void>;
}

const FAQS = [
  {
    q: 'How are prescription medications verified before shipping?',
    a: 'Every Rx item or submitted refill is reviewed by a licensed MediCare Plus pharmacist against physician instructions and potential interactions prior to sealed dispatch.',
  },
  {
    q: 'How fast is local delivery and what is the free shipping threshold?',
    a: 'Orders over $50 qualify for complimentary 2–4 hour temperature-controlled local delivery. Orders under $50 carry a flat $6.50 courier fee.',
  },
  {
    q: 'Are home diagnostic monitors covered by warranty?',
    a: 'Yes. All MediTech and PulsoCare devices include a 2-year manufacturer calibration warranty and seal-intact 14-day replacement guarantee.',
  },
];

export function ContactPage({ user, onSignIn, onSendMessage }: ContactPageProps) {
  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!user) return;
    setSubmitting(true);
    try {
      await onSendMessage({
        name: name.trim() || user.displayName || 'Customer',
        email: email.trim() || user.email || '',
        subject: subject.trim(),
        message: message.trim(),
      });
      setSubject('');
      setMessage('');
      setSent(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-14">
      <div className="border-b border-[#E2ECF3] pb-8">
        <p className="text-xs font-medium text-[#0E9F58] mb-1.5">
          Pharmacy Helpdesk & Flagship Clinic
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F2942] tracking-tight">
          Contact MediCare Plus
        </h1>
        <p className="text-sm text-[#3E566E] mt-2 max-w-2xl">
          Reach our licensed pharmacy team for medication consultations, medical device support, or clinic order pickup hours.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Store Info */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#F7FAFC] border border-[#E2ECF3] rounded-2xl p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <MapPin className="w-5 h-5 text-[#0B74C4] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-sm font-semibold text-[#0F2942]">
                  Flagship Medical Store & Consultation Center
                </h2>
                <p className="text-sm text-[#3E566E] mt-1">
                  420 Harborview Medical Plaza, Suite 104
                  <br />
                  Oakridge District, CA 94107
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Clock className="w-5 h-5 text-[#0E9F58] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-sm font-semibold text-[#0F2942]">
                  Pharmacy & Pickup Hours
                </h2>
                <p className="text-sm text-[#3E566E] mt-1 font-mono tabular-nums">
                  Mon – Sat: 08:00 AM – 09:00 PM
                  <br />
                  Sun: 09:00 AM – 06:00 PM
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Phone className="w-5 h-5 text-[#0B74C4] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-sm font-semibold text-[#0F2942]">
                  Pharmacist Helpline
                </h2>
                <p className="text-sm text-[#3E566E] mt-1 font-mono tabular-nums">
                  +1 (800) 555-0194
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Mail className="w-5 h-5 text-[#0E9F58] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-sm font-semibold text-[#0F2942]">
                  Clinical Care Desk Email
                </h2>
                <p className="text-sm text-[#3E566E] mt-1">
                  care@medicareplus-clinic.example
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E2ECF3] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#0F2942]">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-[#F0F5F9]">
              {FAQS.map((item) => (
                <div key={item.q} className="py-3 first:pt-0 last:pb-0">
                  <p className="font-display text-sm font-semibold text-[#0F2942]">
                    {item.q}
                  </p>
                  <p className="text-xs text-[#3E566E] mt-1 leading-relaxed">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white border border-[#E2ECF3] rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-[#0F2942] mb-1">
            Send a Message to Our Team
          </h2>
          <p className="text-xs text-[#546E85] mb-6">
            Inquiries are routed directly to the MediCare Plus Admin & Pharmacist inbox.
          </p>

          {!user ? (
            <div className="bg-[#EEF6FB] border border-[#CFE3F2] rounded-xl p-6 space-y-4">
              <p className="text-sm text-[#0F2942] leading-relaxed">
                Sign in with Google to send a verified inquiry and track response status from our pharmacy team.
              </p>
              <button
                type="button"
                onClick={() => void onSignIn()}
                className="px-5 py-2.5 bg-[#0B74C4] text-white text-sm font-medium rounded-lg hover:bg-[#095FA3] cursor-pointer"
              >
                Sign in with Google
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {sent && (
                <div className="bg-[#E6F6EE] border border-[#B7E4CC] text-[#0B6B3B] px-4 py-3 rounded-xl text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Message received! Our care coordinator will respond shortly.</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#3E566E] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={user.displayName || 'Your name'}
                    className="w-full px-3.5 py-2 text-sm border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3E566E] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={120}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={user.email || 'you@example.com'}
                    className="w-full px-3.5 py-2 text-sm border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3E566E] mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={140}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Dosage question, equipment warranty, or bulk clinic order"
                  className="w-full px-3.5 py-2 text-sm border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3E566E] mb-1">
                  Message
                </label>
                <textarea
                  required
                  minLength={5}
                  maxLength={800}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share how our pharmacists or store coordinators can assist you..."
                  className="w-full px-3.5 py-2 text-sm border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                />
              </div>

              {errorMsg && <p className="text-xs text-[#DC2626]">{errorMsg}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 bg-[#0B74C4] text-white text-sm font-semibold rounded-lg hover:bg-[#095FA3] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
