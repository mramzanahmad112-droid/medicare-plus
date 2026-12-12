import { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import type { Product, ProductType } from '../types';
import { ProductCard } from '../components/ProductCard';

interface CatalogPageProps {
  mode: ProductType;
  products: Product[];
  onAddToCart: (product: Product) => void;
  onInspectProduct: (product: Product) => void;
}

const MEDICINE_CATEGORIES = [
  'All',
  'Pain Relief',
  'Vitamins & Immunity',
  'Cardiac & Diabetes',
  'Respiratory & Allergy',
  'Daily Wellness',
];

const EQUIPMENT_CATEGORIES = [
  'All',
  'Diagnostic Monitors',
  'First Aid & Surgical',
  'Mobility & Care',
];

export function CatalogPage({
  mode,
  products,
  onAddToCart,
  onInspectProduct,
}: CatalogPageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [rxFilter, setRxFilter] = useState<'all' | 'otc' | 'rx'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  const categories = mode === 'medicine' ? MEDICINE_CATEGORIES : EQUIPMENT_CATEGORIES;

  const filteredProducts = useMemo(() => {
    const queryText = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (p.type !== mode) return false;
      if (category !== 'All' && p.category !== category) return false;
      if (rxFilter === 'otc' && p.requiresRx) return false;
      if (rxFilter === 'rx' && !p.requiresRx) return false;
      if (queryText) {
        const hay = `${p.name} ${p.category} ${p.manufacturer} ${p.dosageOrSpec} ${p.description}`.toLowerCase();
        if (!hay.includes(queryText)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, mode, category, rxFilter, search, sortBy]);

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setRxFilter('all');
    setSortBy('featured');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="border-b border-[#E2ECF3] pb-8 mb-8">
        <p className="text-xs font-medium text-[#0E9F58] mb-1.5">
          {mode === 'medicine'
            ? 'Licensed Pharmacy Formulary'
            : 'Clinical-Grade Home & Clinic Hardware'}
        </p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F2942] tracking-tight">
              {mode === 'medicine' ? 'Shop Medicines & Supplements' : 'Medical Equipment & Care'}
            </h1>
            <p className="text-sm text-[#3E566E] mt-2 max-w-2xl">
              {mode === 'medicine'
                ? 'Search over-the-counter therapeutics, targeted daily vitamins, and prescription refills inspected by our clinical pharmacists.'
                : 'Clinically calibrated diagnostic monitors, surgical first-aid kits, and recovery support hardware ready for home or clinic dispatch.'}
            </p>
          </div>
          <p className="font-mono tabular-nums text-xs text-[#546E85] shrink-0">
            Showing {filteredProducts.length} items
          </p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="space-y-4 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-[#546E85] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                mode === 'medicine'
                  ? 'Search medicines, active dosage, or brand...'
                  : 'Search monitors, first aid, or manufacturer...'
              }
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
            />
          </div>

          {mode === 'medicine' && (
            <div className="md:col-span-3 flex items-center bg-[#F7FAFC] border border-[#E2ECF3] rounded-lg p-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'otc', label: 'OTC' },
                  { id: 'rx', label: 'Rx Only' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRxFilter(tab.id)}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    rxFilter === tab.id
                      ? 'bg-white text-[#0B74C4] shadow-xs'
                      : 'text-[#3E566E] hover:text-[#0F2942]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          <div className={mode === 'medicine' ? 'md:col-span-3' : 'md:col-span-6 md:flex md:justify-end'}>
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full md:w-56 px-3.5 py-2.5 text-sm bg-white border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Customer Rating</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0B74C4] border-[#0B74C4] text-white'
                    : 'bg-white border-[#E2ECF3] text-[#3E566E] hover:border-[#0B74C4] hover:text-[#0F2942]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="bg-[#F7FAFC] border border-[#E2ECF3] rounded-2xl p-12 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-[#0F2942]">
            No matching healthcare items found
          </p>
          <p className="text-sm text-[#546E85]">
            Try clearing your search query or switching to a broader category.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0B74C4] text-white text-sm font-medium rounded-lg hover:bg-[#095FA3] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
              onInspect={onInspectProduct}
            />
          ))}
        </div>
      )}
    </div>
  );
}
