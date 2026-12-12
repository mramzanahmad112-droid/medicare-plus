import { useState } from 'react';
import { Check, Minus, Plus, ShieldCheck, Star, X } from 'lucide-react';
import type { Product } from '../types';
import { ResilientProductImage } from './BrandMark';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onRequestPrescription: () => void;
}

export function ProductModal({
  product,
  onClose,
  onAddToCart,
  onRequestPrescription,
}: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const outOfStock = product.stock <= 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F2942]/45 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="bg-white border border-[#E2ECF3] rounded-2xl max-w-3xl w-full overflow-hidden shadow-xl grid grid-cols-1 md:grid-cols-2">
        <div className="relative bg-[#F7FAFC] aspect-[4/3] md:aspect-auto md:min-h-[380px]">
          <ResilientProductImage
            src={product.imageUrl}
            alt={product.name}
            type={product.type}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="md:hidden absolute top-3 right-3 p-2 bg-white/90 rounded-lg text-[#0F2942] shadow-sm cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div className="text-xs text-[#546E85] flex items-center gap-2">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span>{product.dosageOrSpec}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product details"
                className="hidden md:inline-flex p-1.5 rounded-lg text-[#546E85] hover:text-[#0F2942] hover:bg-[#F7FAFC] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h2
              id="product-modal-title"
              className="font-display text-2xl font-bold text-[#0F2942] mt-2 leading-tight"
            >
              {product.name}
            </h2>
            <p className="text-sm text-[#546E85] mt-1">By {product.manufacturer}</p>

            <div className="flex items-center gap-3 mt-4">
              <span className="font-mono tabular-nums text-2xl font-bold text-[#0F2942]">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="font-mono tabular-nums text-sm text-[#7D95AB] line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
              <span className="text-xs font-medium text-[#0E9F58] flex items-center gap-1 ml-auto">
                <Star className="w-3.5 h-3.5 fill-[#0E9F58]" />
                <span className="font-mono tabular-nums">{product.rating.toFixed(1)}</span>
                <span className="text-[#546E85]">({product.reviewCount} reviews)</span>
              </span>
            </div>

            <p className="text-sm text-[#3E566E] leading-relaxed mt-5">
              {product.description}
            </p>

            <div className="mt-5 pt-4 border-t border-[#E2ECF3] space-y-2 text-xs text-[#3E566E]">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#0E9F58] shrink-0" />
                <span>
                  Availability:{' '}
                  <strong className="font-mono tabular-nums text-[#0F2942]">
                    {outOfStock ? 'Out of Stock' : `${product.stock} units ready to dispatch`}
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0B74C4] shrink-0" />
                <span>
                  {product.requiresRx
                    ? 'Prescription verification required prior to dispatch.'
                    : 'Over-the-counter verified · Batch lot tracked.'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E2ECF3] rounded-lg">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-[#3E566E] hover:text-[#0F2942] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-mono tabular-nums text-sm font-semibold text-[#0F2942]">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="p-2.5 text-[#3E566E] hover:text-[#0F2942] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => {
                  onAddToCart(product, quantity);
                  onClose();
                }}
                className="flex-1 py-2.5 px-5 bg-[#0B74C4] text-white text-sm font-medium rounded-lg hover:bg-[#095FA3] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {outOfStock ? 'Currently Unavailable' : `Add to Cart · $${(product.price * quantity).toFixed(2)}`}
              </button>
            </div>

            {product.requiresRx && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestPrescription();
                }}
                className="w-full py-2.5 px-4 border border-[#0E9F58] text-[#0E9F58] text-xs font-semibold rounded-lg hover:bg-[#E6F6EE] transition-colors cursor-pointer"
              >
                Submit Prescription for Pharmacist Approval
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
