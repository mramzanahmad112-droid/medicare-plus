import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, PaymentMethod } from '../types';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (productId: string, delta: number) => void;
  onRemove: (productId: string) => void;
  onClearCart: () => void;
  user: User | null;
  onSignIn: () => Promise<void>;
  onPlaceOrder: (payload: {
    customerName: string;
    customerPhone: string;
    shippingAddress: string;
    paymentMethod: PaymentMethod;
    notes: string;
  }) => Promise<string>;
  onViewOrders: () => void;
}

export function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClearCart,
  user,
  onSignIn,
  onPlaceOrder,
  onViewOrders,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const freeDeliveryThreshold = 50;
  const deliveryFee = subtotal === 0 || subtotal >= freeDeliveryThreshold ? 0 : 6.5;
  const total = subtotal + deliveryFee;

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!user) {
      setErrorMsg('Please sign in with Google to place your verified order.');
      return;
    }
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const orderId = await onPlaceOrder({
        customerName: customerName.trim() || user.displayName || 'Customer',
        customerPhone: customerPhone.trim(),
        shippingAddress: shippingAddress.trim(),
        paymentMethod,
        notes: notes.trim(),
      });
      setConfirmedOrderId(orderId);
      onClearCart();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit order. Please verify your details.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#0F2942]/40 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white h-full flex flex-col border-l border-[#E2ECF3] shadow-2xl">
        <div className="px-6 py-5 border-b border-[#E2ECF3] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#0B74C4]" />
            <h2 className="font-display text-lg font-bold text-[#0F2942]">
              Your Pharmacy Cart
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrderId(null);
              onClose();
            }}
            aria-label="Close cart drawer"
            className="p-2 rounded-lg text-[#546E85] hover:bg-[#F7FAFC] hover:text-[#0F2942] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {confirmedOrderId ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#E6F6EE] text-[#0E9F58] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#0F2942]">
                Order #{confirmedOrderId.slice(0, 8).toUpperCase()} Confirmed
              </h3>
              <p className="text-sm text-[#3E566E] max-w-sm mx-auto leading-relaxed">
                Preparing your healthcare items for pharmacist verification and sealed dispatch.
              </p>
              <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrderId(null);
                    onClose();
                    onViewOrders();
                  }}
                  className="px-5 py-2.5 bg-[#0B74C4] text-white text-sm font-medium rounded-lg hover:bg-[#095FA3] transition-colors cursor-pointer"
                >
                  Track My Order
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrderId(null);
                    onClose();
                  }}
                  className="px-5 py-2.5 border border-[#E2ECF3] text-[#0F2942] text-sm font-medium rounded-lg hover:bg-[#F7FAFC] transition-colors cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#EEF6FB] text-[#0B74C4] flex items-center justify-center mx-auto">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="font-display text-base font-semibold text-[#0F2942]">
                Your pharmacy cart is empty
              </p>
              <p className="text-sm text-[#546E85]">
                Add medicines, daily vitamins, or diagnostic monitors to begin checkout.
              </p>
            </div>
          ) : (
            <>
              <div className="bg-[#F7FAFC] border border-[#E2ECF3] rounded-lg px-4 py-3 text-xs text-[#3E566E]">
                {subtotal >= freeDeliveryThreshold ? (
                  <span className="text-[#0E9F58] font-medium">
                    Complimentary cold-chain delivery unlocked on orders over $50.00.
                  </span>
                ) : (
                  <span>
                    Add{' '}
                    <strong className="font-mono tabular-nums text-[#0F2942]">
                      ${(freeDeliveryThreshold - subtotal).toFixed(2)}
                    </strong>{' '}
                    more for complimentary delivery (otherwise $6.50 flat rate).
                  </span>
                )}
              </div>

              <ul className="divide-y divide-[#E2ECF3]">
                {items.map(({ product, quantity }) => (
                  <li key={product.id} className="py-4 flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-semibold text-[#0F2942] truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-[#546E85] mt-0.5">
                        {product.dosageOrSpec} ·{' '}
                        <span className="font-mono tabular-nums">
                          ${product.price.toFixed(2)}
                        </span>{' '}
                        each
                      </p>

                      <div className="mt-3 flex items-center gap-3">
                        <div className="inline-flex items-center border border-[#E2ECF3] rounded-md">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${product.name}`}
                            onClick={() => onUpdateQty(product.id, -1)}
                            className="p-1.5 text-[#3E566E] hover:text-[#0F2942] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center font-mono tabular-nums text-xs font-semibold text-[#0F2942]">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${product.name}`}
                            onClick={() => onUpdateQty(product.id, 1)}
                            className="p-1.5 text-[#3E566E] hover:text-[#0F2942] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemove(product.id)}
                          aria-label={`Remove ${product.name}`}
                          className="text-xs text-[#546E85] hover:text-[#DC2626] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="font-mono tabular-nums text-sm font-semibold text-[#0F2942] shrink-0">
                      ${(product.price * quantity).toFixed(2)}
                    </div>
                  </li>
                ))}
              </ul>

              <form onSubmit={handleCheckout} className="pt-4 border-t border-[#E2ECF3] space-y-4">
                <h3 className="font-display text-sm font-semibold text-[#0F2942]">
                  Delivery & Payment Details
                </h3>

                {!user ? (
                  <div className="bg-[#EEF6FB] border border-[#CFE3F2] rounded-xl p-4 space-y-3">
                    <p className="text-xs text-[#0F2942] leading-relaxed">
                      Sign in with your verified Google account to link this order to your patient profile and track delivery live.
                    </p>
                    <button
                      type="button"
                      onClick={() => void onSignIn()}
                      className="w-full py-2.5 px-4 bg-[#0B74C4] text-white text-sm font-medium rounded-lg hover:bg-[#095FA3] transition-colors cursor-pointer"
                    >
                      Sign in with Google to Checkout
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#3E566E] mb-1">
                          Full Name
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder={user.displayName || 'Patient full name'}
                          className="w-full px-3 py-2 text-sm border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#3E566E] mb-1">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          required
                          minLength={5}
                          maxLength={30}
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="+1 (555) 234-5678"
                          className="w-full px-3 py-2 text-sm border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#3E566E] mb-1">
                        Delivery Address
                      </label>
                      <input
                        type="text"
                        required
                        minLength={5}
                        maxLength={300}
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        placeholder="Street address, apartment, city, postal code"
                        className="w-full px-3 py-2 text-sm border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#3E566E] mb-1">
                        Payment Method
                      </label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                        className="w-full px-3 py-2 text-sm border border-[#E2ECF3] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                      >
                        <option value="Cash on Delivery">Cash on Delivery</option>
                        <option value="Card on File">Card on File</option>
                        <option value="Insurance Co-Pay">Insurance Co-Pay</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#3E566E] mb-1">
                        Pharmacist / Delivery Notes (Optional)
                      </label>
                      <input
                        type="text"
                        maxLength={300}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Gate code, cold-pack request, or consultation note"
                        className="w-full px-3 py-2 text-sm border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                      />
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <p className="text-xs text-[#DC2626] bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {errorMsg}
                  </p>
                )}

                <div className="pt-3 border-t border-[#E2ECF3] space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#3E566E]">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#3E566E]">
                    <span>Delivery</span>
                    <span className="font-mono tabular-nums">
                      {deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold text-[#0F2942] text-base pt-1">
                    <span>Total</span>
                    <span className="font-mono tabular-nums">${total.toFixed(2)}</span>
                  </div>
                </div>

                {user && (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-5 bg-[#0E9F58] text-white text-sm font-semibold rounded-lg hover:bg-[#0B874A] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {submitting ? 'Placing Order...' : `Confirm Order · $${total.toFixed(2)}`}
                  </button>
                )}
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
