import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { CheckCircle2, ClipboardList, FileCheck2, ShieldCheck } from 'lucide-react';
import type { Prescription } from '../types';

interface PrescriptionsPageProps {
  user: User | null;
  onSignIn: () => Promise<void>;
  prescriptions: Prescription[];
  onSubmitPrescription: (payload: {
    patientName: string;
    phone: string;
    doctorName: string;
    medicationNotes: string;
    deliveryPreference: 'Home Delivery' | 'Store Pickup';
  }) => Promise<void>;
}

const STATUS_STYLE: Record<Prescription['status'], string> = {
  Submitted: 'bg-[#EEF6FB] text-[#0B74C4] border-[#CFE3F2]',
  'Pharmacist Reviewing': 'bg-amber-50 text-amber-800 border-amber-200',
  'Approved & Ready': 'bg-[#E6F6EE] text-[#0E9F58] border-[#B7E4CC]',
  'Requires Clarification': 'bg-red-50 text-[#DC2626] border-red-200',
};

export function PrescriptionsPage({
  user,
  onSignIn,
  prescriptions,
  onSubmitPrescription,
}: PrescriptionsPageProps) {
  const [patientName, setPatientName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [medicationNotes, setMedicationNotes] = useState('');
  const [deliveryPreference, setDeliveryPreference] = useState<'Home Delivery' | 'Store Pickup'>(
    'Home Delivery',
  );
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!user) return;
    setSubmitting(true);
    try {
      await onSubmitPrescription({
        patientName: patientName.trim() || user.displayName || 'Patient',
        phone: phone.trim(),
        doctorName: doctorName.trim(),
        medicationNotes: medicationNotes.trim(),
        deliveryPreference,
      });
      setDoctorName('');
      setMedicationNotes('');
      setSubmittedOk(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit prescription.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="border-b border-[#E2ECF3] pb-8 mb-10">
        <p className="text-xs font-medium text-[#0E9F58] mb-1.5">
          Digital Pharmacy Desk
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F2942] tracking-tight">
          Prescription Verification & Refills
        </h1>
        <p className="text-sm text-[#3E566E] mt-2 max-w-2xl">
          Submit your clinician prescription details for rapid pharmacist safety verification, dosage guidance, and sealed home delivery or reception pickup.
        </p>
      </div>

      {/* 3-step workflow */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
        <div className="bg-[#F7FAFC] border border-[#E2ECF3] rounded-xl p-5">
          <ClipboardList className="w-5 h-5 text-[#0B74C4] mb-3" />
          <h2 className="font-display text-sm font-semibold text-[#0F2942]">
            01. Submit Prescription Details
          </h2>
          <p className="text-xs text-[#3E566E] mt-1.5 leading-relaxed">
            Provide patient name, prescribing physician, and medication dosage instructions.
          </p>
        </div>

        <div className="bg-[#F7FAFC] border border-[#E2ECF3] rounded-xl p-5">
          <ShieldCheck className="w-5 h-5 text-[#0E9F58] mb-3" />
          <h2 className="font-display text-sm font-semibold text-[#0F2942]">
            02. Pharmacist Review
          </h2>
          <p className="text-xs text-[#3E566E] mt-1.5 leading-relaxed">
            Our clinical pharmacist checks interactions, active stock, and clinic verification.
          </p>
        </div>

        <div className="bg-[#F7FAFC] border border-[#E2ECF3] rounded-xl p-5">
          <FileCheck2 className="w-5 h-5 text-[#0B74C4] mb-3" />
          <h2 className="font-display text-sm font-semibold text-[#0F2942]">
            03. Approved Dispatch
          </h2>
          <p className="text-xs text-[#3E566E] mt-1.5 leading-relaxed">
            Track real-time approval status below and receive sealed delivery or pickup confirmation.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <div className="lg:col-span-6 bg-white border border-[#E2ECF3] rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-[#0F2942] mb-1">
            New Prescription Request
          </h2>
          <p className="text-xs text-[#546E85] mb-6">
            Encrypted patient submission linked directly to your account.
          </p>

          {!user ? (
            <div className="bg-[#EEF6FB] border border-[#CFE3F2] rounded-xl p-6 space-y-4">
              <p className="text-sm text-[#0F2942] leading-relaxed">
                Sign in with Google so our pharmacists can securely tie your prescription request to your patient profile and reply with approval notes.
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
              {submittedOk && (
                <div className="bg-[#E6F6EE] border border-[#B7E4CC] text-[#0B6B3B] px-4 py-3 rounded-xl text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Prescription submitted to the pharmacy queue.</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#3E566E] mb-1">
                    Patient Full Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder={user.displayName || 'Patient name'}
                    className="w-full px-3.5 py-2 text-sm border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3E566E] mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    required
                    minLength={5}
                    maxLength={30}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 234-5678"
                    className="w-full px-3.5 py-2 text-sm border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#3E566E] mb-1">
                    Prescribing Physician / Clinic
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    placeholder="Dr. Hannah Alvarez · Oakridge Clinic"
                    className="w-full px-3.5 py-2 text-sm border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3E566E] mb-1">
                    Fulfillment Preference
                  </label>
                  <select
                    value={deliveryPreference}
                    onChange={(e) =>
                      setDeliveryPreference(e.target.value as 'Home Delivery' | 'Store Pickup')
                    }
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                  >
                    <option value="Home Delivery">Home Delivery</option>
                    <option value="Store Pickup">Store Pickup</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3E566E] mb-1">
                  Medication Name, Strength & Refill Notes
                </label>
                <textarea
                  required
                  minLength={3}
                  maxLength={600}
                  rows={4}
                  value={medicationNotes}
                  onChange={(e) => setMedicationNotes(e.target.value)}
                  placeholder="e.g., GlucoStabil XR 500mg, 60 tablets, once daily with evening meal; Rx #48291"
                  className="w-full px-3.5 py-2 text-sm border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                />
              </div>

              {errorMsg && <p className="text-xs text-[#DC2626]">{errorMsg}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-5 bg-[#0E9F58] text-white text-sm font-semibold rounded-lg hover:bg-[#0B874A] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit for Pharmacist Verification'}
              </button>
            </form>
          )}
        </div>

        {/* Live Status List */}
        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#0F2942]">
            Your Prescription Status
          </h2>

          {!user ? (
            <div className="bg-[#F7FAFC] border border-[#E2ECF3] rounded-xl p-6 text-sm text-[#546E85]">
              Sign in above to view your submitted prescriptions and pharmacist notes.
            </div>
          ) : prescriptions.length === 0 ? (
            <div className="bg-[#F7FAFC] border border-[#E2ECF3] rounded-xl p-8 text-center">
              <p className="font-display text-base font-semibold text-[#0F2942]">
                No prescription requests yet
              </p>
              <p className="text-xs text-[#546E85] mt-1">
                Submitted prescriptions will appear here with live pharmacist approval updates.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {prescriptions.map((rx) => (
                <article
                  key={rx.id}
                  className="bg-white border border-[#E2ECF3] rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs text-[#546E85]">
                        RX-{rx.id.slice(0, 6).toUpperCase()} · {rx.deliveryPreference}
                      </p>
                      <h3 className="font-display text-base font-semibold text-[#0F2942] mt-0.5">
                        {rx.patientName} — {rx.doctorName}
                      </h3>
                    </div>
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-md border whitespace-nowrap shrink-0 ${STATUS_STYLE[rx.status]}`}
                    >
                      {rx.status}
                    </span>
                  </div>

                  <p className="text-sm text-[#3E566E] leading-relaxed">
                    {rx.medicationNotes}
                  </p>

                  {rx.pharmacistReply && (
                    <div className="bg-[#EEF6FB] border border-[#CFE3F2] rounded-lg px-3.5 py-2.5 text-xs text-[#0F2942]">
                      <strong className="font-semibold">Pharmacist Note:</strong> {rx.pharmacistReply}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
