import type { User } from 'firebase/auth';
import type { PageId } from '../types';
import { MediCareLogoMark } from './BrandMark';

interface FooterProps {
  onNavigate: (page: PageId) => void;
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function Footer({ onNavigate, user, isAdmin, onSignIn, onSignOut }: FooterProps) {
  return (
    <footer className="bg-[#F7FAFC] border-t border-[#E2ECF3] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <MediCareLogoMark className="w-7 h-7" />
              <span className="font-display text-lg font-bold text-[#0F2942]">
                MediCare <span className="text-[#0E9F58]">Plus</span>
              </span>
            </button>
            <p className="text-xs text-[#3E566E] leading-relaxed">
              Your Health, Our Priority. Licensed clinical pharmacy, wellness formulary, and home diagnostic hardware.
            </p>
            <p className="text-xs text-[#546E85]">
              420 Harborview Medical Plaza · Suite 104
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#0F2942] mb-3">
              Storefront
            </h3>
            <ul className="space-y-2 text-xs text-[#3E566E]">
              <li>
                <button type="button" onClick={() => onNavigate('home')} className="hover:text-[#0B74C4] cursor-pointer">
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('medicines')} className="hover:text-[#0B74C4] cursor-pointer">
                  Shop Medicines
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('equipment')} className="hover:text-[#0B74C4] cursor-pointer">
                  Medical Equipment
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('prescriptions')} className="hover:text-[#0B74C4] cursor-pointer">
                  Prescriptions & Refills
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#0F2942] mb-3">
              Care & Operations
            </h3>
            <ul className="space-y-2 text-xs text-[#3E566E]">
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#0B74C4] cursor-pointer">
                  About MediCare Plus
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('orders')} className="hover:text-[#0B74C4] cursor-pointer">
                  My Orders & Tracking
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#0B74C4] cursor-pointer">
                  Contact & Clinic Hours
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('admin')} className="hover:text-[#0B74C4] cursor-pointer">
                  Store Admin Panel
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#0F2942]">
              Patient & Admin Account
            </h3>
            {user ? (
              <div className="space-y-2">
                <p className="text-xs text-[#3E566E] truncate">
                  Signed in as <strong className="text-[#0F2942]">{user.email}</strong>
                </p>
                {isAdmin && (
                  <p className="text-xs font-medium text-[#0E9F58]">
                    Store Administrator Active
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="px-3.5 py-1.5 border border-[#E2ECF3] bg-white text-xs font-medium text-[#0F2942] rounded-lg hover:border-[#0B74C4] cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-[#546E85]">
                  Sign in to place orders, track prescriptions, or access the Admin Console.
                </p>
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="px-4 py-2 bg-[#0B74C4] text-white text-xs font-medium rounded-lg hover:bg-[#095FA3] cursor-pointer"
                >
                  Sign in with Google
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E2ECF3] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#546E85]">
          <p>© {new Date().getFullYear()} MediCare Plus Pharmacy & Healthcare Supply. All rights reserved.</p>
          <p>Licensed Clinical Pharmacy · Helpline +1 (800) 555-0194</p>
        </div>
      </div>
    </footer>
  );
}
