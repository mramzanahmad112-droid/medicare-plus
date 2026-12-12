import { useMemo, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  ClipboardCheck,
  Database,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  Pill,
  Plus,
  Search,
  ShieldAlert,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type {
  ContactMessage,
  Order,
  OrderStatus,
  Prescription,
  PrescriptionStatus,
  Product,
  ProductCategory,
  ProductType,
  Review,
} from '../types';

type AdminTab = 'overview' | 'products' | 'orders' | 'prescriptions' | 'inquiries' | 'reviews';

interface AdminPageProps {
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  products: Product[];
  hasFirestoreProducts: boolean;
  orders: Order[];
  prescriptions: Prescription[];
  messages: ContactMessage[];
  reviews: Review[];
  onSeedCatalog: () => Promise<void>;
  onSaveProduct: (product: Omit<Product, 'id'>, existingId?: string) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  onUpdatePrescription: (
    prescriptionId: string,
    status: PrescriptionStatus,
    pharmacistReply: string,
  ) => Promise<void>;
  onToggleMessageStatus: (messageId: string, status: 'Open' | 'Resolved') => Promise<void>;
  onToggleReviewVerified: (reviewId: string, verified: boolean) => Promise<void>;
  onDeleteReview: (reviewId: string) => Promise<void>;
}

const CATEGORIES: ProductCategory[] = [
  'Pain Relief',
  'Vitamins & Immunity',
  'Cardiac & Diabetes',
  'Respiratory & Allergy',
  'Diagnostic Monitors',
  'First Aid & Surgical',
  'Mobility & Care',
  'Daily Wellness',
];

const IMAGE_PRESETS = [
  { label: 'Clinical Medicine Pack', url: '/src/assets/images/med_clinical_relief_1797059198241.jpg' },
  { label: 'Emerald Supplement Bottle', url: '/src/assets/images/med_emerald_vitamins_1797059197751.jpg' },
  { label: 'Blood Pressure Monitor', url: '/src/assets/images/equip_bp_monitor_1797059197961.jpg' },
  { label: 'Stethoscope & SpO2 Kit', url: '/src/assets/images/equip_diagnostic_kit_1797059198874.jpg' },
  { label: 'First Aid Trauma Case', url: '/src/assets/images/equip_first_aid_case_1797059200312.jpg' },
];

export function AdminPage({
  user,
  isAdmin,
  onSignIn,
  onSignOut,
  products,
  hasFirestoreProducts,
  orders,
  prescriptions,
  messages,
  reviews,
  onSeedCatalog,
  onSaveProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onUpdatePrescription,
  onToggleMessageStatus,
  onToggleReviewVerified,
  onDeleteReview,
}: AdminPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [productSearch, setProductSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState<'All' | OrderStatus>('All');
  const [seeding, setSeeding] = useState(false);

  // Product modal form state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Pain Relief');
  const [type, setType] = useState<ProductType>('medicine');
  const [price, setPrice] = useState('18.50');
  const [originalPrice, setOriginalPrice] = useState('');
  const [stock, setStock] = useState('50');
  const [dosageOrSpec, setDosageOrSpec] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(IMAGE_PRESETS[0].url);
  const [requiresRx, setRequiresRx] = useState(false);
  const [featured, setFeatured] = useState(true);
  const [popular, setPopular] = useState(false);
  const [specialOffer, setSpecialOffer] = useState(false);
  const [offerLabel, setOfferLabel] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [formError, setFormError] = useState('');

  // Prescription reply drafts
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const metrics = useMemo(() => {
    const revenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    const activeOrders = orders.filter(
      (o) => o.status === 'Pending' || o.status === 'Verified' || o.status === 'Dispatched',
    ).length;
    const lowStock = products.filter((p) => p.stock <= 25).length;
    const openRx = prescriptions.filter(
      (r) => r.status === 'Submitted' || r.status === 'Pharmacist Reviewing',
    ).length;
    return { revenue, activeOrders, lowStock, openRx };
  }, [orders, products, prescriptions]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.manufacturer.toLowerCase().includes(q),
    );
  }, [products, productSearch]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'All') return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const openNewProduct = () => {
    setEditingProduct(null);
    setName('');
    setCategory('Pain Relief');
    setType('medicine');
    setPrice('19.50');
    setOriginalPrice('');
    setStock('60');
    setDosageOrSpec('500mg · 60 Tablets');
    setManufacturer('Clarity Pharma Labs');
    setDescription('');
    setImageUrl(IMAGE_PRESETS[0].url);
    setRequiresRx(false);
    setFeatured(true);
    setPopular(false);
    setSpecialOffer(false);
    setOfferLabel('');
    setFormError('');
    setShowProductForm(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setCategory(p.category);
    setType(p.type);
    setPrice(String(p.price));
    setOriginalPrice(p.originalPrice ? String(p.originalPrice) : '');
    setStock(String(p.stock));
    setDosageOrSpec(p.dosageOrSpec);
    setManufacturer(p.manufacturer);
    setDescription(p.description);
    setImageUrl(p.imageUrl);
    setRequiresRx(p.requiresRx);
    setFeatured(p.featured);
    setPopular(p.popular);
    setSpecialOffer(p.specialOffer);
    setOfferLabel(p.offerLabel || '');
    setFormError('');
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    const parsedPrice = Number(price);
    const parsedOrig = originalPrice.trim() ? Number(originalPrice) : undefined;
    const parsedStock = Math.max(0, Math.round(Number(stock)));
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setFormError('Enter a valid non-negative price.');
      return;
    }

    setSavingProduct(true);
    try {
      await onSaveProduct(
        {
          name: name.trim(),
          category,
          type,
          price: parsedPrice,
          ...(parsedOrig && parsedOrig > 0 ? { originalPrice: parsedOrig } : {}),
          stock: parsedStock,
          dosageOrSpec: dosageOrSpec.trim(),
          manufacturer: manufacturer.trim(),
          description: description.trim(),
          requiresRx,
          featured,
          popular,
          specialOffer,
          ...(offerLabel.trim() ? { offerLabel: offerLabel.trim() } : {}),
          imageUrl: imageUrl.trim() || IMAGE_PRESETS[0].url,
          rating: editingProduct?.rating ?? 4.8,
          reviewCount: editingProduct?.reviewCount ?? 1,
        },
        editingProduct?.id,
      );
      setShowProductForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSavingProduct(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-12 h-12 rounded-xl bg-[#EEF6FB] text-[#0B74C4] flex items-center justify-center mx-auto">
          <LayoutDashboard className="w-6 h-6" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#0F2942]">
          MediCare Plus Admin Console
        </h1>
        <p className="text-sm text-[#3E566E] leading-relaxed">
          Sign in with your authorized store administrator Google account to manage medicine inventory, medical equipment pricing, customer orders, and prescription approvals.
        </p>
        <button
          type="button"
          onClick={() => void onSignIn()}
          className="px-6 py-2.5 bg-[#0B74C4] text-white text-sm font-semibold rounded-lg hover:bg-[#095FA3] cursor-pointer"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#0F2942]">
          Administrator Access Restricted
        </h1>
        <p className="text-sm text-[#3E566E] leading-relaxed">
          You are currently signed in as <strong className="text-[#0F2942]">{user.email}</strong>. Store inventory, order fulfillment, and prescription approvals require the authorized administrator account.
        </p>
        <button
          type="button"
          onClick={() => void onSignOut()}
          className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#E2ECF3] bg-white text-[#0F2942] text-sm font-medium rounded-lg hover:bg-[#F7FAFC] cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign Out & Switch Account
        </button>
      </div>
    );
  }

  const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Inventory', icon: Pill, count: products.length },
    { id: 'orders', label: 'Orders', icon: Package, count: orders.length },
    { id: 'prescriptions', label: 'Prescriptions', icon: ClipboardCheck, count: prescriptions.length },
    { id: 'inquiries', label: 'Inquiries', icon: MessageSquare, count: messages.length },
    { id: 'reviews', label: 'Reviews', icon: Star, count: reviews.length },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F7FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
        {/* Sidebar Navigation (240px desktop) */}
        <aside className="lg:w-60 shrink-0 space-y-2">
          <div className="bg-white border border-[#E2ECF3] rounded-xl p-4 mb-4">
            <p className="text-xs text-[#546E85]">Signed in as Admin</p>
            <p className="text-xs font-semibold text-[#0F2942] truncate mt-0.5">{user.email}</p>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="mt-3 text-xs font-medium text-[#0B74C4] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>

          <nav className="bg-white border border-[#E2ECF3] rounded-xl p-2 flex lg:flex-col gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EEF6FB] text-[#0B74C4] font-semibold'
                      : 'text-[#3E566E] hover:bg-[#F7FAFC] hover:text-[#0F2942]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && (
                    <span className="font-mono tabular-nums text-xs text-[#546E85]">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace Viewport */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Top Breadcrumb Bar */}
          <div className="bg-white border border-[#E2ECF3] rounded-xl px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#546E85]">
                MediCare Plus / Admin Console / <span className="text-[#0F2942] font-medium capitalize">{activeTab}</span>
              </p>
              <h1 className="font-display text-xl font-bold text-[#0F2942] mt-0.5 capitalize">
                {activeTab === 'overview'
                  ? 'Store Performance Overview'
                  : activeTab === 'products'
                    ? 'Medicines & Equipment Inventory'
                    : activeTab === 'orders'
                      ? 'Customer Order Fulfillment'
                      : activeTab === 'prescriptions'
                        ? 'Pharmacist Prescription Queue'
                        : activeTab === 'inquiries'
                          ? 'Customer Inquiries'
                          : 'Storefront Reviews'}
              </h1>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {!hasFirestoreProducts && (
                <button
                  type="button"
                  disabled={seeding}
                  onClick={async () => {
                    setSeeding(true);
                    try {
                      await onSeedCatalog();
                    } finally {
                      setSeeding(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0E9F58] text-white text-xs font-semibold rounded-lg hover:bg-[#0B874A] disabled:opacity-50 whitespace-nowrap cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5" />
                  {seeding ? 'Syncing...' : 'Sync Starter Catalog to DB'}
                </button>
              )}

              <button
                type="button"
                onClick={openNewProduct}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B74C4] text-white text-xs font-semibold rounded-lg hover:bg-[#095FA3] whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Product
              </button>
            </div>
          </div>

          {/* Tab: Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E2ECF3] rounded-xl p-5">
                  <p className="text-xs text-[#546E85]">Confirmed Revenue</p>
                  <p className="font-mono tabular-nums text-2xl font-bold text-[#0F2942] mt-1">
                    ${metrics.revenue.toFixed(2)}
                  </p>
                </div>
                <div className="bg-white border border-[#E2ECF3] rounded-xl p-5">
                  <p className="text-xs text-[#546E85]">Active Orders</p>
                  <p className="font-mono tabular-nums text-2xl font-bold text-[#0B74C4] mt-1">
                    {metrics.activeOrders}
                  </p>
                </div>
                <div className="bg-white border border-[#E2ECF3] rounded-xl p-5">
                  <p className="text-xs text-[#546E85]">Low Stock SKUs (≤25)</p>
                  <p className="font-mono tabular-nums text-2xl font-bold text-amber-700 mt-1">
                    {metrics.lowStock}
                  </p>
                </div>
                <div className="bg-white border border-[#E2ECF3] rounded-xl p-5">
                  <p className="text-xs text-[#546E85]">Pending Prescriptions</p>
                  <p className="font-mono tabular-nums text-2xl font-bold text-[#0E9F58] mt-1">
                    {metrics.openRx}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#E2ECF3] rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-base font-semibold text-[#0F2942]">
                    Recent Customer Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-medium text-[#0B74C4] hover:underline cursor-pointer"
                  >
                    Manage All Orders →
                  </button>
                </div>

                {orders.length === 0 ? (
                  <p className="text-sm text-[#546E85] py-6 text-center">
                    No customer orders recorded yet. Orders placed at checkout appear here immediately.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-xs text-[#546E85] border-b border-[#E2ECF3]">
                          <th className="pb-2.5 font-medium">Order</th>
                          <th className="pb-2.5 font-medium">Customer</th>
                          <th className="pb-2.5 font-medium">Status</th>
                          <th className="pb-2.5 font-medium text-right">Items</th>
                          <th className="pb-2.5 font-medium text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0F5F9]">
                        {orders.slice(0, 6).map((o) => (
                          <tr key={o.id} className="hover:bg-[#F7FAFC]">
                            <td className="py-3 font-mono tabular-nums text-xs text-[#0F2942]">
                              #{o.id.slice(0, 8).toUpperCase()}
                            </td>
                            <td className="py-3 text-[#0F2942]">{o.customerName}</td>
                            <td className="py-3 text-xs font-medium text-[#0B74C4]">{o.status}</td>
                            <td className="py-3 text-right font-mono tabular-nums text-[#3E566E]">
                              {o.items.reduce((s, i) => s + i.quantity, 0)}
                            </td>
                            <td className="py-3 text-right font-mono tabular-nums font-semibold text-[#0F2942]">
                              ${o.total.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab: Products & Inventory */}
          {activeTab === 'products' && (
            <div className="bg-white border border-[#E2ECF3] rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#546E85] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Filter catalog by name, category, or brand..."
                    className="w-full pl-9 pr-4 py-2 text-sm border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                  />
                </div>
                <p className="font-mono tabular-nums text-xs text-[#546E85]">
                  {filteredProducts.length} SKUs listed
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-[#546E85] border-b border-[#E2ECF3]">
                      <th className="pb-3 font-medium">Product</th>
                      <th className="pb-3 font-medium">Category</th>
                      <th className="pb-3 font-medium">Type</th>
                      <th className="pb-3 font-medium text-right">Stock</th>
                      <th className="pb-3 font-medium text-right">Price</th>
                      <th className="pb-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F5F9]">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F7FAFC]">
                        <td className="py-3 pr-4">
                          <p className="font-medium text-[#0F2942]">{p.name}</p>
                          <p className="text-xs text-[#546E85]">
                            {p.dosageOrSpec} {p.requiresRx ? '· Rx Required' : ''}
                          </p>
                        </td>
                        <td className="py-3 pr-4 text-xs text-[#3E566E]">{p.category}</td>
                        <td className="py-3 pr-4 text-xs capitalize text-[#3E566E]">{p.type}</td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums">
                          <span className={p.stock <= 25 ? 'text-amber-700 font-semibold' : 'text-[#0F2942]'}>
                            {p.stock}
                          </span>
                          {p.stock <= 25 && (
                            <span className="block text-[11px] text-amber-700">Low Stock</span>
                          )}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums font-semibold text-[#0F2942]">
                          ${p.price.toFixed(2)}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            className="text-xs font-medium text-[#0B74C4] hover:underline mr-3 cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void onDeleteProduct(p.id)}
                            className="text-xs font-medium text-[#DC2626] hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab: Orders */}
          {activeTab === 'orders' && (
            <div className="bg-white border border-[#E2ECF3] rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                {(['All', 'Pending', 'Verified', 'Dispatched', 'Delivered', 'Cancelled'] as const).map(
                  (status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setOrderFilter(status)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                        orderFilter === status
                          ? 'bg-[#0B74C4] border-[#0B74C4] text-white'
                          : 'bg-white border-[#E2ECF3] text-[#3E566E] hover:border-[#0B74C4]'
                      }`}
                    >
                      {status}
                    </button>
                  ),
                )}
              </div>

              {filteredOrders.length === 0 ? (
                <p className="text-sm text-[#546E85] py-10 text-center">
                  No orders matching filter “{orderFilter}”.
                </p>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((order) => (
                    <div
                      key={order.id}
                      className="border border-[#E2ECF3] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="font-mono tabular-nums text-xs text-[#546E85]">
                          #{order.id.slice(0, 8).toUpperCase()} · {order.paymentMethod}
                        </p>
                        <p className="font-display text-sm font-semibold text-[#0F2942]">
                          {order.customerName} ({order.customerPhone})
                        </p>
                        <p className="text-xs text-[#3E566E]">{order.shippingAddress}</p>
                        <p className="text-xs text-[#546E85]">
                          {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                        </p>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right">
                          <p className="text-xs text-[#546E85]">Total</p>
                          <p className="font-mono tabular-nums text-base font-bold text-[#0F2942]">
                            ${order.total.toFixed(2)}
                          </p>
                        </div>

                        <select
                          aria-label={`Update status for order ${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            void onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className="px-3 py-2 text-xs font-medium border border-[#E2ECF3] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Verified">Verified</option>
                          <option value="Dispatched">Dispatched</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab: Prescriptions */}
          {activeTab === 'prescriptions' && (
            <div className="bg-white border border-[#E2ECF3] rounded-xl p-6 space-y-4">
              {prescriptions.length === 0 ? (
                <p className="text-sm text-[#546E85] py-10 text-center">
                  No prescription submissions in queue yet.
                </p>
              ) : (
                prescriptions.map((rx) => {
                  const replyValue = replyDrafts[rx.id] ?? rx.pharmacistReply ?? '';
                  return (
                    <div
                      key={rx.id}
                      className="border border-[#E2ECF3] rounded-xl p-5 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <p className="font-mono text-xs text-[#546E85]">
                            RX-{rx.id.slice(0, 6).toUpperCase()} · {rx.deliveryPreference} · {rx.phone}
                          </p>
                          <h3 className="font-display text-base font-semibold text-[#0F2942]">
                            {rx.patientName} — Dr. {rx.doctorName}
                          </h3>
                        </div>

                        <select
                          aria-label={`Prescription status for ${rx.patientName}`}
                          value={rx.status}
                          onChange={(e) =>
                            void onUpdatePrescription(
                              rx.id,
                              e.target.value as PrescriptionStatus,
                              replyValue,
                            )
                          }
                          className="px-3 py-1.5 text-xs font-medium border border-[#E2ECF3] rounded-lg bg-white"
                        >
                          <option value="Submitted">Submitted</option>
                          <option value="Pharmacist Reviewing">Pharmacist Reviewing</option>
                          <option value="Approved & Ready">Approved & Ready</option>
                          <option value="Requires Clarification">Requires Clarification</option>
                        </select>
                      </div>

                      <p className="text-sm text-[#3E566E]">{rx.medicationNotes}</p>

                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          maxLength={400}
                          value={replyValue}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({ ...prev, [rx.id]: e.target.value }))
                          }
                          placeholder="Add clinical verification note or pickup instructions..."
                          className="flex-1 px-3 py-2 text-xs border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            void onUpdatePrescription(rx.id, rx.status, replyValue)
                          }
                          className="px-4 py-2 bg-[#0E9F58] text-white text-xs font-medium rounded-lg hover:bg-[#0B874A] whitespace-nowrap cursor-pointer"
                        >
                          Save Pharmacist Note
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Tab: Customer Inquiries */}
          {activeTab === 'inquiries' && (
            <div className="bg-white border border-[#E2ECF3] rounded-xl p-6 space-y-4">
              {messages.length === 0 ? (
                <p className="text-sm text-[#546E85] py-10 text-center">
                  No customer support messages yet.
                </p>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="border border-[#E2ECF3] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-[#546E85]">
                        {msg.name} ({msg.email})
                      </p>
                      <h3 className="font-display text-sm font-semibold text-[#0F2942]">
                        {msg.subject}
                      </h3>
                      <p className="text-xs text-[#3E566E]">{msg.message}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void onToggleMessageStatus(
                          msg.id,
                          msg.status === 'Open' ? 'Resolved' : 'Open',
                        )
                      }
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 cursor-pointer ${
                        msg.status === 'Resolved'
                          ? 'bg-[#E6F6EE] border-[#B7E4CC] text-[#0E9F58]'
                          : 'bg-[#EEF6FB] border-[#CFE3F2] text-[#0B74C4]'
                      }`}
                    >
                      {msg.status === 'Resolved' ? 'Resolved (Reopen)' : 'Open (Mark Resolved)'}
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Tab: Reviews */}
          {activeTab === 'reviews' && (
            <div className="bg-white border border-[#E2ECF3] rounded-xl p-6 space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="border border-[#E2ECF3] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs text-[#546E85]">
                      {rev.authorName} · {rev.authorRole} ·{' '}
                      <span className="font-mono tabular-nums">{rev.rating}/5</span>
                    </p>
                    <p className="text-xs font-medium text-[#0B74C4]">{rev.productName}</p>
                    <p className="text-sm text-[#3E566E]">{rev.comment}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void onToggleReviewVerified(rev.id, !rev.verified)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                        rev.verified
                          ? 'bg-[#E6F6EE] border-[#B7E4CC] text-[#0E9F58]'
                          : 'bg-white border-[#E2ECF3] text-[#3E566E]'
                      }`}
                    >
                      {rev.verified ? 'Verified' : 'Verify'}
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete review by ${rev.authorName}`}
                      onClick={() => void onDeleteReview(rev.id)}
                      className="p-2 text-[#DC2626] hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {showProductForm && (
        <div
          className="fixed inset-0 z-50 bg-[#0F2942]/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E2ECF3] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#0F2942]">
                {editingProduct ? 'Edit Catalog Item' : 'Add New Medicine or Equipment'}
              </h2>
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                className="p-2 rounded-lg text-[#546E85] hover:bg-[#F7FAFC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#3E566E] mb-1">
                    Product Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3E566E] mb-1">
                    Manufacturer / Brand
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#E2ECF3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B74C4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#3E566E] mb-1">
                    Section Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as ProductType)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E2ECF3] rounded-lg"
                  >
                    <option value="medicine">Medicine</option>
                    <option value="equipment">Medical Equipment</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3E566E] mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProductCategory)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E2ECF3] rounded-lg"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3E566E] mb-1">
                    Dosage / Spec
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={dosageOrSpec}
                    onChange={(e) => setDosageOrSpec(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#E2ECF3] rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#3E566E] mb-1">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-[#E2ECF3] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3E566E] mb-1">
                    Original Price (Optional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-[#E2ECF3] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3E566E] mb-1">
                    Stock Count
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-[#E2ECF3] rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#3E566E] mb-1">
                    Product Studio Visual
                  </label>
                  <select
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E2ECF3] rounded-lg"
                  >
                    {IMAGE_PRESETS.map((preset) => (
                      <option key={preset.url} value={preset.url}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3E566E] mb-1">
                    Offer Label (Optional, max 40 chars)
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={offerLabel}
                    onChange={(e) => setOfferLabel(e.target.value)}
                    placeholder="e.g., Save 15%"
                    className="w-full px-3 py-2 text-sm border border-[#E2ECF3] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3E566E] mb-1">
                  Clinical Description
                </label>
                <textarea
                  required
                  maxLength={1000}
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E2ECF3] rounded-lg"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-xs text-[#0F2942]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requiresRx}
                    onChange={(e) => setRequiresRx(e.target.checked)}
                  />
                  <span>Requires Prescription (Rx)</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                  />
                  <span>Featured on Home</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={popular}
                    onChange={(e) => setPopular(e.target.checked)}
                  />
                  <span>Popular Pick</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={specialOffer}
                    onChange={(e) => setSpecialOffer(e.target.checked)}
                  />
                  <span>Special Offer</span>
                </label>
              </div>

              {formError && <p className="text-xs text-[#DC2626]">{formError}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="px-4 py-2 border border-[#E2ECF3] text-sm font-medium rounded-lg text-[#3E566E] hover:bg-[#F7FAFC] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-5 py-2 bg-[#0B74C4] text-white text-sm font-semibold rounded-lg hover:bg-[#095FA3] disabled:opacity-50 cursor-pointer"
                >
                  {savingProduct ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
