export type PageId =
  | 'home'
  | 'about'
  | 'medicines'
  | 'equipment'
  | 'prescriptions'
  | 'orders'
  | 'contact'
  | 'admin';

export type ProductType = 'medicine' | 'equipment';

export type ProductCategory =
  | 'Pain Relief'
  | 'Vitamins & Immunity'
  | 'Cardiac & Diabetes'
  | 'Respiratory & Allergy'
  | 'Diagnostic Monitors'
  | 'First Aid & Surgical'
  | 'Mobility & Care'
  | 'Daily Wellness';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  type: ProductType;
  price: number;
  originalPrice?: number;
  stock: number;
  dosageOrSpec: string;
  manufacturer: string;
  description: string;
  requiresRx: boolean;
  featured: boolean;
  popular: boolean;
  specialOffer: boolean;
  offerLabel?: string;
  imageUrl: string;
  rating: number;
  reviewCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus = 'Pending' | 'Verified' | 'Dispatched' | 'Delivered' | 'Cancelled';

export type PaymentMethod = 'Cash on Delivery' | 'Card on File' | 'Insurance Co-Pay';

export interface OrderItemSummary {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  type: ProductType;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  paymentMethod: PaymentMethod;
  items: OrderItemSummary[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type PrescriptionStatus =
  | 'Submitted'
  | 'Pharmacist Reviewing'
  | 'Approved & Ready'
  | 'Requires Clarification';

export interface Prescription {
  id: string;
  userId: string;
  patientName: string;
  phone: string;
  doctorName: string;
  medicationNotes: string;
  deliveryPreference: 'Home Delivery' | 'Store Pickup';
  status: PrescriptionStatus;
  pharmacistReply?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Review {
  id: string;
  userId: string;
  authorName: string;
  authorRole: string;
  productName: string;
  rating: number;
  comment: string;
  verified: boolean;
  createdAt?: unknown;
}

export interface ContactMessage {
  id: string;
  userId: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'Open' | 'Resolved';
  createdAt?: unknown;
}
