import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { ArrowRight, CheckCircle2, FileText, ShieldCheck, Star, Truck } from 'lucide-react';
import type { PageId, Product, Review } from '../types';
import { ProductCard } from '../components/ProductCard';

interface HomePageProps {
  products: Product[];
  reviews: Review[];
  onNavigate: (page: PageId) => void;
  onAddToCart: (product: Product) => void;
  onInspectProduct: (product: Product) => void;
  user: User | null;
  onSignIn: () => Promise<void>;
  onSubmitReview: (payload: {
    authorName: string;
    authorRole: string;
    productName: string;
    rating: number;
    comment: string;
  }) => Promise<void>;
}

const HOME_CATEGORIES = [
  'All Featured',
  'Pain Relief',
  'Vitamins & Immunity',
  'Cardiac & Diabetes',
  'Diagnostic Monitors',
  'First Aid & Surgical',
] as const;

export function HomePage({
  products,
  reviews,
  onNavigate,
  onAddToCart,
  onInspectProduct,
  user,
  onSignIn,
  onSubmitReview,
}: HomePageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All Featured');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [authorName, setAuthorName] = useState(user?.displayName || '');
  const [authorRole, setAuthorRole] = useState('Verified Patient');
  const [productName, setProductName] = useState(products[0]?.name || 'MediTech BP-300 Upper Arm Monitor');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const featuredProducts =
    selectedCategory === 'All Featured'
      ? products.filter((p) => p.featured).slice(0, 6)
      : products.filter((p) => p.category === selectedCategory).slice(0, 6);

  const popularAndOffers = products.filter((p) => p.popular || p.specialOffer).slice(0, 3);

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setReviewError('');
    if (!user) return;
    setSubmittingReview(true);
    try {
      await onSubmitReview({
        authorName: authorName.trim() || user.displayName || 'Verified Patient',
        authorRole: authorRole.trim() || 'Verified Patient',
        productName,
        rating,
        comment: comment.trim(),
      });
      setComment('');
      setReviewSuccess(true);
      setShowReviewForm(false);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Unable to save review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div>
      {/* 1. Hero Split + Full-Width 4-Column Clinic Strip */}
      <section className="bg-[#F7FAFC] border-b border-[#E2ECF3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center py-2">
              <p className="text-xs font-medium text-[#0E9F58] tracking-wide mb-3">
                Licensed Clinical Pharmacy · Your Health, Our Priority
              </p>
              <h1
                className="font-display font-bold text-[#0F2942] leading-[1.1] tracking-tight max-w-xl"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.35rem)', textWrap: 'balance' }}
              >
                Trusted medicines and clinical care, delivered cleanly to your door.
              </h1>
              <p className="text-base text-[#3E566E] leading-relaxed mt-5 max-w-lg">
                Browse pharmacist-verified prescription refills, daily wellness supplements, and calibrated home diagnostic monitors with transparent batch sourcing.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('medicines')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#0B74C4] text-white text-sm font-semibold rounded-lg hover:bg-[#095FA3] transition-colors duration-150 whitespace-nowrap cursor-pointer"
                >
                  <span>Shop Medicines</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('prescriptions')}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-[#E2ECF3] text-[#0F2942] text-sm font-medium rounded-lg hover:border-[#0E9F58] hover:text-[#0E9F58] transition-colors duration-150 whitespace-nowrap cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-[#0E9F58]" />
                  <span>Upload Prescription</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#E2ECF3] bg-white h-full min-h-[280px] lg:min-h-[420px]">
                <img
                  src="/src/assets/images/hero_medicare_pharmacy_1797059197362.jpg"
                  alt="MediCare Plus modern pharmacy counter and licensed clinical pharmacist assisting a customer"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column clinic KPI/service strip below hero split */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E2ECF3] rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#546E85]">Pharmacist Review</span>
                <ShieldCheck className="w-4 h-4 text-[#0E9F58]" />
              </div>
              <p className="font-mono tabular-nums text-xl font-bold text-[#0F2942]">100% Verified</p>
              <p className="text-xs text-[#3E566E] mt-1">Licensed clinical check on every Rx order</p>
            </div>

            <div className="bg-white border border-[#E2ECF3] rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#546E85]">Express Dispatch</span>
                <Truck className="w-4 h-4 text-[#0B74C4]" />
              </div>
              <p className="font-mono tabular-nums text-xl font-bold text-[#0F2942]">2–4 Hours</p>
              <p className="text-xs text-[#3E566E] mt-1">Temperature-sealed local courier delivery</p>
            </div>

            <div className="bg-white border border-[#E2ECF3] rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#546E85]">Clinical Catalog</span>
                <CheckCircle2 className="w-4 h-4 text-[#0E9F58]" />
              </div>
              <p className="font-mono tabular-nums text-xl font-bold text-[#0F2942]">
                {products.length}+ Essentials
              </p>
              <p className="text-xs text-[#3E566E] mt-1">Medicines, vitamins & diagnostic gear</p>
            </div>

            <div className="bg-white border border-[#E2ECF3] rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#546E85]">Patient Satisfaction</span>
                <Star className="w-4 h-4 text-[#0E9F58]" />
              </div>
              <p className="font-mono tabular-nums text-xl font-bold text-[#0F2942]">4.9 / 5.0</p>
              <p className="text-xs text-[#3E566E] mt-1">Rated across 1,400+ fulfilled orders</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Medicines & Interactive Category Filter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium text-[#0B74C4] mb-1.5">
              Curated Pharmacy Essentials
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942] tracking-tight">
              Featured Medicines & Categories
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-[#F7FAFC] p-1.5 rounded-xl border border-[#E2ECF3]">
            {HOME_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#0B74C4] shadow-xs border border-[#E2ECF3]'
                      : 'text-[#3E566E] hover:text-[#0F2942]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
              onInspect={onInspectProduct}
            />
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#E2ECF3]">
          <p className="text-sm text-[#3E566E]">
            Looking for calibrated home blood pressure monitors or surgical first-aid kits?
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('medicines')}
              className="text-sm font-semibold text-[#0B74C4] hover:underline whitespace-nowrap cursor-pointer"
            >
              Browse All Medicines →
            </button>
            <button
              type="button"
              onClick={() => onNavigate('equipment')}
              className="text-sm font-semibold text-[#0E9F58] hover:underline whitespace-nowrap cursor-pointer"
            >
              Shop Medical Equipment →
            </button>
          </div>
        </div>
      </section>

      {/* 3. Special Offers & Popular Products */}
      <section className="bg-[#EEF6FB]/65 border-y border-[#E2ECF3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-[#0E9F58] mb-1.5">
                Seasonal Healthcare Savings
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942] tracking-tight">
                Popular Products & Clinical Bundles
              </h2>
              <p className="text-sm text-[#3E566E] mt-2 max-w-xl leading-relaxed">
                Save up to 19% on pharmacist-selected daily immunity packs, home blood pressure monitors, and family trauma first-aid kits—with complimentary cold-chain shipping over $50.
              </p>
            </div>
            <div className="lg:col-span-5 flex lg:justify-end gap-3">
              <button
                type="button"
                onClick={() => onNavigate('prescriptions')}
                className="px-5 py-2.5 bg-white border border-[#E2ECF3] text-[#0F2942] text-sm font-medium rounded-lg hover:border-[#0B74C4] transition-colors whitespace-nowrap cursor-pointer"
              >
                Refill Prescription
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-5 py-2.5 bg-[#0E9F58] text-white text-sm font-medium rounded-lg hover:bg-[#0B874A] transition-colors whitespace-nowrap cursor-pointer"
              >
                Ask a Pharmacist
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularAndOffers.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onInspect={onInspectProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Customer & Clinician Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#0B74C4] mb-1.5">
              Verified Patient & Clinician Feedback
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2942] tracking-tight">
              Customer Reviews
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowReviewForm((prev) => !prev)}
            className="px-4 py-2 border border-[#E2ECF3] bg-white text-sm font-medium text-[#0F2942] rounded-lg hover:border-[#0B74C4] hover:text-[#0B74C4] transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            {showReviewForm ? 'Close Review Form' : 'Write a Review'}
          </button>
        </div>

        {reviewSuccess && (
          <div className="mb-6 bg-[#E6F6EE] border border-[#B7E4CC] text-[#0B6B3B] px-4 py-3 rounded-xl text-sm">
            Thank you—your healthcare review has been published to the MediCare Plus storefront.
          </div>
        )}

        {showReviewForm && (
          <div className="mb-8 bg-[#F7FAFC] border border-[#E2ECF3] rounded-xl p-6">
            {!user ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-[#3E566E]">
                  Sign in with Google to share verified feedback on your recent medicine or medical device order.
                </p>
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="px-4 py-2 bg-[#0B74C4] text-white text-sm font-medium rounded-lg hover:bg-[#095FA3] whitespace-nowrap cursor-pointer"
                >
                  Sign in with Google
                </button>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#3E566E] mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder={user.displayName || 'Your full name'}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3E566E] mb-1">
                      Role / Context
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={authorRole}
                      onChange={(e) => setAuthorRole(e.target.value)}
                      placeholder="Verified Patient · Clinic Nurse"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3E566E] mb-1">
                      Product Reviewed
                    </label>
                    <select
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-start">
                  <div>
                    <label className="block text-xs font-medium text-[#3E566E] mb-1">
                      Rating
                    </label>
                    <select
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                    >
                      <option value={5}>5 Stars — Excellent</option>
                      <option value={4}>4 Stars — Good</option>
                      <option value={3}>3 Stars — Satisfactory</option>
                      <option value={2}>2 Stars — Fair</option>
                      <option value={1}>1 Star — Needs Care</option>
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-[#3E566E] mb-1">
                      Your Experience
                    </label>
                    <textarea
                      required
                      minLength={5}
                      maxLength={500}
                      rows={2}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Describe product quality, delivery speed, or pharmacist guidance..."
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                    />
                  </div>
                </div>

                {reviewError && (
                  <p className="text-xs text-[#DC2626]">{reviewError}</p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-5 py-2 bg-[#0E9F58] text-white text-sm font-medium rounded-lg hover:bg-[#0B874A] disabled:opacity-50 cursor-pointer"
                  >
                    {submittingReview ? 'Publishing...' : 'Publish Review'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.slice(0, 6).map((rev) => (
            <article
              key={rev.id}
              className="bg-white border border-[#E2ECF3] rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-0.5 text-[#0E9F58]" aria-label={`${rev.rating} out of 5 stars`}>
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-[#0E9F58]" />
                    ))}
                  </div>
                  <span className="text-xs text-[#546E85]">
                    {rev.verified ? 'Verified Buyer' : 'Community Review'}
                  </span>
                </div>
                <p className="text-sm text-[#3E566E] leading-relaxed">
                  “{rev.comment}”
                </p>
              </div>

              <div className="pt-4 border-t border-[#F0F5F9]">
                <p className="font-display text-sm font-semibold text-[#0F2942]">
                  {rev.authorName}
                </p>
                <p className="text-xs text-[#546E85] mt-0.5">{rev.authorRole}</p>
                <p className="text-xs text-[#0B74C4] mt-1 truncate">{rev.productName}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
