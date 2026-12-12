import { HeartPulse, ShieldCheck, Stethoscope, Truck } from 'lucide-react';
import type { PageId } from '../types';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

const SERVICES = [
  {
    index: '01',
    title: 'Pharmacist Medication Reviews',
    detail:
      'Every prescription and chronic-care order undergoes a licensed pharmacist drug-interaction and dosage verification before sealed dispatch.',
    icon: ShieldCheck,
  },
  {
    index: '02',
    title: 'Diagnostic Device Calibration',
    detail:
      'Blood pressure cuffs, infrared thermometers, and SpO2 monitors are sourced directly from ISO-certified medical manufacturers with lot traceability.',
    icon: Stethoscope,
  },
  {
    index: '03',
    title: 'Temperature-Controlled Delivery',
    detail:
      'Insulated cold-chain packaging preserves potency for biologics, vitamins, and temperature-sensitive formulations from clinic shelf to doorstep.',
    icon: Truck,
  },
  {
    index: '04',
    title: 'Chronic Care Refill Sync',
    detail:
      'Align multiple family prescriptions into a single monthly delivery schedule with proactive refill reminders from our care desk.',
    icon: HeartPulse,
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
      {/* Store Introduction with Attached Reference Clinic Image */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-medium text-[#0E9F58] mb-2">
            About MediCare Plus
          </p>
          <h1
            className="font-display font-bold text-[#0F2942] leading-tight tracking-tight"
            style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)', textWrap: 'balance' }}
          >
            Compassionate Care, Better Health.
          </h1>
          <p className="text-base text-[#3E566E] leading-relaxed mt-5">
            Founded as a neighborhood clinical pharmacy and diagnostic center, MediCare Plus bridges modern hospital-grade standards with effortless home access. Whether you walk up to our reception desk or order online, every bottle and medical device is handled with clinical precision.
          </p>
          <p className="text-sm text-[#546E85] leading-relaxed mt-4">
            Our licensed pharmacists, care coordinators, and logistics specialists work side by side so families and local clinics receive authentic formulations without pharmacy queues.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('medicines')}
              className="px-5 py-2.5 bg-[#0B74C4] text-white text-sm font-medium rounded-lg hover:bg-[#095FA3] transition-colors cursor-pointer"
            >
              Explore Pharmacy Catalog
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="px-5 py-2.5 border border-[#E2ECF3] text-[#0F2942] text-sm font-medium rounded-lg hover:border-[#0B74C4] transition-colors cursor-pointer"
            >
              Visit or Contact Clinic
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl overflow-hidden border border-[#E2ECF3] bg-[#F7FAFC] h-full min-h-[300px]">
            <img
              src="/assets/aistudio/image_e69de928.png"
              alt="MediCare Plus clinic reception and consultation wing displaying Your Health Our Priority"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 py-10 border-y border-[#E2ECF3]">
        <div className="space-y-3">
          <p className="text-xs font-medium text-[#0B74C4]">Our Mission</p>
          <h2 className="font-display text-2xl font-bold text-[#0F2942]">
            Making clinical-grade care accessible and transparent.
          </h2>
          <p className="text-sm text-[#3E566E] leading-relaxed">
            We eliminate guesswork from buying medicines and home health hardware online. Every item in our catalog carries clear dosage labeling, manufacturer provenance, and direct access to a licensed pharmacist when questions arise.
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-medium text-[#0E9F58]">Our Vision</p>
          <h2 className="font-display text-2xl font-bold text-[#0F2942]">
            Connected preventive care for every household.
          </h2>
          <p className="text-sm text-[#3E566E] leading-relaxed">
            By pairing verified preventive supplements, digital home diagnostics, and rapid prescription fulfillment into one calm platform, we help patients and physicians monitor health trends earlier and stay ahead of chronic care.
          </p>
        </div>
      </section>

      {/* Healthcare Services */}
      <section>
        <div className="mb-8">
          <p className="text-xs font-medium text-[#0E9F58] mb-1.5">Clinical Capabilities</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942] tracking-tight">
            Healthcare Services We Provide
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.index}
                className="bg-white border border-[#E2ECF3] rounded-xl p-6 flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-lg bg-[#EEF6FB] text-[#0B74C4] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#0F2942]">
                    {service.index}. {service.title}
                  </h3>
                  <p className="text-sm text-[#3E566E] leading-relaxed mt-1.5">
                    {service.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
