import { useState } from 'react';
import type { User } from 'firebase/auth';
import { PackageCheck, ShoppingBag, XCircle } from 'lucide-react';
import type { Order, PageId } from '../types';

interface OrdersPageProps {
  user: User | null;
  onSignIn: () => Promise<void>;
  orders: Order[];
  onCancelOrder: (orderId: string) => Promise<void>;
  onNavigate: (page: PageId) => void;
}

const ORDER_STATUS_BADGE: Record<Order['status'], string> = {
  Pending: 'bg-[#EEF6FB] text-[#0B74C4] border-[#CFE3F2]',
  Verified: 'bg-sky-50 text-[#0B74C4] border-sky-200',
  Dispatched: 'bg-amber-50 text-amber-800 border-amber-200',
  Delivered: 'bg-[#E6F6EE] text-[#0E9F58] border-[#B7E4CC]',
  Cancelled: 'bg-slate-100 text-[#546E85] border-slate-200',
};

export function OrdersPage({
  user,
  onSignIn,
  orders,
  onCancelOrder,
  onNavigate,
}: OrdersPageProps) {
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const handleCancel = async (orderId: string) => {
    setCancellingId(orderId);
    try {
      await onCancelOrder(orderId);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="border-b border-[#E2ECF3] pb-8 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#0B74C4] mb-1.5">
            Order History & Delivery Tracker
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F2942] tracking-tight">
            My Pharmacy Orders
          </h1>
          <p className="text-sm text-[#3E566E] mt-2">
            Monitor verification, sealed dispatch, and doorstep delivery status for your orders.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('medicines')}
          className="px-4 py-2 bg-[#0B74C4] text-white text-sm font-medium rounded-lg hover:bg-[#095FA3] whitespace-nowrap self-start sm:self-auto cursor-pointer"
        >
          Continue Shopping
        </button>
      </div>

      {!user ? (
        <div className="bg-[#F7FAFC] border border-[#E2ECF3] rounded-2xl p-10 text-center max-w-xl mx-auto space-y-4">
          <PackageCheck className="w-8 h-8 text-[#0B74C4] mx-auto" />
          <h2 className="font-display text-xl font-bold text-[#0F2942]">
            Sign in to view your orders
          </h2>
          <p className="text-sm text-[#3E566E]">
            Your order receipts and shipping addresses are private and protected by account verification.
          </p>
          <button
            type="button"
            onClick={() => void onSignIn()}
            className="px-5 py-2.5 bg-[#0B74C4] text-white text-sm font-medium rounded-lg hover:bg-[#095FA3] cursor-pointer"
          >
            Sign in with Google
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-[#F7FAFC] border border-[#E2ECF3] rounded-2xl p-12 text-center max-w-xl mx-auto space-y-4">
          <ShoppingBag className="w-8 h-8 text-[#0E9F58] mx-auto" />
          <h2 className="font-display text-xl font-bold text-[#0F2942]">
            No orders placed yet
          </h2>
          <p className="text-sm text-[#3E566E]">
            Browse our pharmacy formulary or home diagnostic monitors to place your first verified order.
          </p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('medicines')}
              className="px-5 py-2.5 bg-[#0B74C4] text-white text-sm font-medium rounded-lg hover:bg-[#095FA3] cursor-pointer"
            >
              Shop Medicines
            </button>
            <button
              type="button"
              onClick={() => onNavigate('equipment')}
              className="px-5 py-2.5 border border-[#E2ECF3] bg-white text-[#0F2942] text-sm font-medium rounded-lg hover:border-[#0B74C4] cursor-pointer"
            >
              Medical Equipment
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <article
              key={order.id}
              className="bg-white border border-[#E2ECF3] rounded-2xl p-6 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F0F5F9]">
                <div>
                  <p className="font-mono tabular-nums text-xs text-[#546E85]">
                    Order #{order.id.slice(0, 8).toUpperCase()} · {order.paymentMethod}
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#0F2942] mt-0.5">
                    Delivering to {order.customerName}
                  </h2>
                  <p className="text-xs text-[#546E85] mt-0.5">
                    {order.shippingAddress} · {order.customerPhone}
                  </p>
                </div>

                <div className="flex items-center gap-3 self-start sm:self-center">
                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-md border whitespace-nowrap ${ORDER_STATUS_BADGE[order.status]}`}
                  >
                    {order.status}
                  </span>

                  {order.status === 'Pending' && (
                    <button
                      type="button"
                      disabled={cancellingId === order.id}
                      onClick={() => void handleCancel(order.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#DC2626] border border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      {cancellingId === order.id ? 'Cancelling...' : 'Cancel Order'}
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-[#546E85] border-b border-[#F0F5F9]">
                      <th className="pb-2 font-medium">Item</th>
                      <th className="pb-2 font-medium text-right">Qty</th>
                      <th className="pb-2 font-medium text-right">Unit Price</th>
                      <th className="pb-2 font-medium text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F5F9]">
                    {order.items.map((item, idx) => (
                      <tr key={`${item.productId}-${idx}`}>
                        <td className="py-2.5 text-[#0F2942] font-medium">{item.name}</td>
                        <td className="py-2.5 text-right font-mono tabular-nums text-[#3E566E]">
                          {item.quantity}
                        </td>
                        <td className="py-2.5 text-right font-mono tabular-nums text-[#3E566E]">
                          ${item.price.toFixed(2)}
                        </td>
                        <td className="py-2.5 text-right font-mono tabular-nums font-semibold text-[#0F2942]">
                          ${(item.price * item.quantity).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pt-3 border-t border-[#F0F5F9] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#546E85]">
                <span>{order.notes ? `Note: ${order.notes}` : 'Standard sealed pharmacy dispatch'}</span>
                <div className="flex items-center gap-4 font-mono tabular-nums text-sm">
                  <span>Subtotal: ${order.subtotal.toFixed(2)}</span>
                  <span>
                    Delivery: {order.deliveryFee === 0 ? 'Free' : `$${order.deliveryFee.toFixed(2)}`}
                  </span>
                  <strong className="text-[#0F2942]">Total: ${order.total.toFixed(2)}</strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
