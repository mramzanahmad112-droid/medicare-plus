import { Plus, Star } from 'lucide-react';
import type { Product } from '../types';
import { ResilientProductImage } from './BrandMark';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onInspect: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart, onInspect }: ProductCardProps) {
  const outOfStock = product.stock <= 0;

  return (
    <article className="group bg-white border border-[#E2ECF3] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => onInspect(product)}
        className="relative aspect-[4/3] w-full bg-[#F7FAFC] overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0B74C4]"
      >
        <ResilientProductImage
          src={product.imageUrl}
          alt={product.name}
          type={product.type}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#546E85] mb-1.5">
            <span className="truncate">{product.category}</span>
            {product.requiresRx ? (
              <span className="text-[#0B74C4] font-medium whitespace-nowrap shrink-0">
                Rx Required
              </span>
            ) : product.offerLabel ? (
              <span className="text-[#0E9F58] font-medium whitespace-nowrap shrink-0">
                {product.offerLabel}
              </span>
            ) : (
              <span className="whitespace-nowrap shrink-0">
                {outOfStock ? 'Out of stock' : 'In stock'}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onInspect(product)}
            className="text-left block w-full cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            <h3 className="font-display text-base font-semibold text-[#0F2942] leading-snug line-clamp-2 group-hover:text-[#0B74C4] transition-colors">
              {product.name}
            </h3>
          </button>

          <p className="text-xs text-[#546E85] mt-1 truncate">
            {product.dosageOrSpec} <span aria-hidden="true">·</span> {product.manufacturer}
          </p>
        </div>

        <div className="pt-3 border-t border-[#F0F5F9] flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono tabular-nums text-base font-semibold text-[#0F2942]">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="font-mono tabular-nums text-xs text-[#7D95AB] line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 text-xs text-[#546E85] mt-0.5">
              <Star className="w-3.5 h-3.5 text-[#0E9F58] fill-[#0E9F58]" />
              <span className="font-mono tabular-nums font-medium text-[#0F2942]">
                {product.rating.toFixed(1)}
              </span>
              <span>({product.reviewCount})</span>
            </div>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onAddToCart(product)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#EEF6FB] text-[#0B74C4] hover:bg-[#0B74C4] hover:text-white disabled:opacity-45 disabled:pointer-events-none transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>{outOfStock ? 'Unavailable' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
