import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { Check } from 'lucide-react';
import {
  auth,
  db,
  handleFirestoreError,
  isUserAdmin,
  OperationType,
  signInWithGoogle,
  signOutAccount,
} from './firebase';
import { STARTER_PRODUCTS, STARTER_REVIEWS } from './data/seedCatalog';
import type {
  CartItem,
  ContactMessage,
  Order,
  OrderStatus,
  PageId,
  PaymentMethod,
  Prescription,
  PrescriptionStatus,
  Product,
  Review,
} from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { CatalogPage } from './pages/CatalogPage';
import { PrescriptionsPage } from './pages/PrescriptionsPage';
import { OrdersPage } from './pages/OrdersPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

function toTimestampMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'object' && value !== null && 'toMillis' in value) {
    return (value as { toMillis: () => number }).toMillis();
  }
  return 0;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [firestoreReviews, setFirestoreReviews] = useState<Review[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('medicare_plus_cart');
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);

  const adminActive = useMemo(() => isUserAdmin(user), [user]);

  useEffect(() => {
    localStorage.setItem('medicare_plus_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Public catalog listener
  useEffect(() => {
    const q = query(collection(db, 'products'), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Product, 'id'>),
        }));
        setFirestoreProducts(list);
        setProductsLoaded(true);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'products');
      },
    );
    return unsub;
  }, []);

  // Public reviews listener
  useEffect(() => {
    const q = query(collection(db, 'reviews'), limit(30));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Review, 'id'>),
        }));
        list.sort((a, b) => toTimestampMillis(b.createdAt) - toTimestampMillis(a.createdAt));
        setFirestoreReviews(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'reviews');
      },
    );
    return unsub;
  }, []);

  // Authenticated orders listener (Admin sees all; Customer sees own)
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setOrders([]);
      return;
    }
    const q = adminActive
      ? query(collection(db, 'orders'), limit(50))
      : query(collection(db, 'orders'), where('userId', '==', user.uid), limit(50));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Order, 'id'>),
        }));
        list.sort((a, b) => toTimestampMillis(b.createdAt) - toTimestampMillis(a.createdAt));
        setOrders(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      },
    );
    return unsub;
  }, [authReady, user, adminActive]);

  // Authenticated prescriptions listener
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setPrescriptions([]);
      return;
    }
    const q = adminActive
      ? query(collection(db, 'prescriptions'), limit(50))
      : query(collection(db, 'prescriptions'), where('userId', '==', user.uid), limit(50));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Prescription, 'id'>),
        }));
        list.sort((a, b) => toTimestampMillis(b.createdAt) - toTimestampMillis(a.createdAt));
        setPrescriptions(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'prescriptions');
      },
    );
    return unsub;
  }, [authReady, user, adminActive]);

  // Admin contact messages listener
  useEffect(() => {
    if (!authReady || !user || !adminActive) {
      setMessages([]);
      return;
    }
    const q = query(collection(db, 'contactMessages'), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ContactMessage, 'id'>),
        }));
        list.sort((a, b) => toTimestampMillis(b.createdAt) - toTimestampMillis(a.createdAt));
        setMessages(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'contactMessages');
      },
    );
    return unsub;
  }, [authReady, user, adminActive]);

  const products = useMemo(() => {
    if (productsLoaded && firestoreProducts.length > 0) {
      return firestoreProducts;
    }
    return STARTER_PRODUCTS;
  }, [productsLoaded, firestoreProducts]);

  const reviews = useMemo(() => {
    if (firestoreReviews.length > 0) {
      return [...firestoreReviews, ...STARTER_REVIEWS];
    }
    return STARTER_REVIEWS;
  }, [firestoreReviews]);

  const navigate = (page: PageId) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (msg: string) => {
    setToastText(msg);
    window.setTimeout(() => {
      setToastText((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const handleAddToCart = (product: Product, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(product.stock, item.quantity + qty) }
            : item,
        );
      }
      return [...prev, { product, quantity: Math.min(product.stock, qty) }];
    });
    showToast(`Added ${product.name} to cart`);
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: Math.min(item.product.stock, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleSignIn = async () => {
    await signInWithGoogle();
  };

  const handleSignOut = async () => {
    await signOutAccount();
  };

  const handlePlaceOrder = async (payload: {
    customerName: string;
    customerPhone: string;
    shippingAddress: string;
    paymentMethod: PaymentMethod;
    notes: string;
  }): Promise<string> => {
    if (!user) throw new Error('Sign in required.');
    const subtotal = Number(
      cart.reduce((s, i) => s + i.product.price * i.quantity, 0).toFixed(2),
    );
    const deliveryFee = subtotal >= 50 ? 0 : 6.5;
    const total = Number((subtotal + deliveryFee).toFixed(2));
    const orderItems = cart.slice(0, 30).map((i) => ({
      productId: i.product.id,
      name: i.product.name,
      price: i.product.price,
      quantity: i.quantity,
      type: i.product.type,
    }));

    try {
      const ref = await addDoc(collection(db, 'orders'), {
        userId: user.uid,
        customerName: payload.customerName,
        customerEmail: user.email || 'patient@medicareplus.example',
        customerPhone: payload.customerPhone,
        shippingAddress: payload.shippingAddress,
        paymentMethod: payload.paymentMethod,
        items: orderItems,
        subtotal,
        deliveryFee,
        total,
        status: 'Pending',
        ...(payload.notes ? { notes: payload.notes } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return ref.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'orders');
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'Cancelled',
        updatedAt: serverTimestamp(),
      });
      showToast('Order cancelled');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleSubmitPrescription = async (payload: {
    patientName: string;
    phone: string;
    doctorName: string;
    medicationNotes: string;
    deliveryPreference: 'Home Delivery' | 'Store Pickup';
  }) => {
    if (!user) throw new Error('Sign in required.');
    try {
      await addDoc(collection(db, 'prescriptions'), {
        userId: user.uid,
        patientName: payload.patientName,
        phone: payload.phone,
        doctorName: payload.doctorName,
        medicationNotes: payload.medicationNotes,
        deliveryPreference: payload.deliveryPreference,
        status: 'Submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Prescription submitted');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'prescriptions');
    }
  };

  const handleSubmitReview = async (payload: {
    authorName: string;
    authorRole: string;
    productName: string;
    rating: number;
    comment: string;
  }) => {
    if (!user) throw new Error('Sign in required.');
    try {
      await addDoc(collection(db, 'reviews'), {
        userId: user.uid,
        authorName: payload.authorName,
        authorRole: payload.authorRole,
        productName: payload.productName,
        rating: payload.rating,
        comment: payload.comment,
        verified: false,
        createdAt: serverTimestamp(),
      });
      showToast('Review published');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reviews');
    }
  };

  const handleSendMessage = async (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => {
    if (!user) throw new Error('Sign in required.');
    try {
      await addDoc(collection(db, 'contactMessages'), {
        userId: user.uid,
        name: payload.name,
        email: payload.email,
        subject: payload.subject,
        message: payload.message,
        status: 'Open',
        createdAt: serverTimestamp(),
      });
      showToast('Message sent');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'contactMessages');
    }
  };

  // Admin handlers
  const handleSeedCatalog = async () => {
    try {
      const batch = writeBatch(db);
      STARTER_PRODUCTS.slice(0, 10).forEach((item) => {
        const { id, ...rest } = item;
        const ref = doc(db, 'products', id);
        batch.set(ref, {
          ...rest,
          stock: Math.round(rest.stock),
          reviewCount: Math.round(rest.reviewCount),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      showToast('Starter catalog synced to Firestore');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  };

  const handleSaveProduct = async (productData: Omit<Product, 'id'>, existingId?: string) => {
    try {
      const cleanPayload = {
        name: productData.name,
        category: productData.category,
        type: productData.type,
        price: Number(productData.price),
        ...(productData.originalPrice ? { originalPrice: Number(productData.originalPrice) } : {}),
        stock: Math.round(productData.stock),
        dosageOrSpec: productData.dosageOrSpec,
        manufacturer: productData.manufacturer,
        description: productData.description,
        requiresRx: Boolean(productData.requiresRx),
        featured: Boolean(productData.featured),
        popular: Boolean(productData.popular),
        specialOffer: Boolean(productData.specialOffer),
        ...(productData.offerLabel ? { offerLabel: productData.offerLabel } : {}),
        imageUrl: productData.imageUrl,
        rating: Number(productData.rating),
        reviewCount: Math.round(productData.reviewCount),
      };

      if (existingId && firestoreProducts.some((p) => p.id === existingId)) {
        const existing = firestoreProducts.find((p) => p.id === existingId);
        await setDoc(doc(db, 'products', existingId), {
          ...cleanPayload,
          createdAt: existing?.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('Product updated');
      } else {
        const newRef = existingId ? doc(db, 'products', existingId) : doc(collection(db, 'products'));
        await setDoc(newRef, {
          ...cleanPayload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('Product added to catalog');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
      showToast('Product deleted');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: serverTimestamp(),
      });
      showToast(`Order marked ${status}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleUpdatePrescription = async (
    prescriptionId: string,
    status: PrescriptionStatus,
    pharmacistReply: string,
  ) => {
    try {
      await updateDoc(doc(db, 'prescriptions', prescriptionId), {
        status,
        ...(pharmacistReply.trim() ? { pharmacistReply: pharmacistReply.trim() } : {}),
        updatedAt: serverTimestamp(),
      });
      showToast('Prescription status updated');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `prescriptions/${prescriptionId}`);
    }
  };

  const handleToggleMessageStatus = async (messageId: string, status: 'Open' | 'Resolved') => {
    try {
      await updateDoc(doc(db, 'contactMessages', messageId), { status });
      showToast(`Inquiry marked ${status}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${messageId}`);
    }
  };

  const handleToggleReviewVerified = async (reviewId: string, verified: boolean) => {
    if (!firestoreReviews.some((r) => r.id === reviewId)) return;
    try {
      await updateDoc(doc(db, 'reviews', reviewId), { verified });
      showToast(verified ? 'Review verified' : 'Verification removed');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reviews/${reviewId}`);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!firestoreReviews.some((r) => r.id === reviewId)) return;
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
      showToast('Review deleted');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F2942]">
      <Navbar
        currentPage={currentPage}
        onNavigate={navigate}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            products={products}
            reviews={reviews}
            onNavigate={navigate}
            onAddToCart={(p) => handleAddToCart(p, 1)}
            onInspectProduct={setInspectedProduct}
            user={user}
            onSignIn={handleSignIn}
            onSubmitReview={handleSubmitReview}
          />
        )}

        {currentPage === 'about' && <AboutPage onNavigate={navigate} />}

        {currentPage === 'medicines' && (
          <CatalogPage
            mode="medicine"
            products={products}
            onAddToCart={(p) => handleAddToCart(p, 1)}
            onInspectProduct={setInspectedProduct}
          />
        )}

        {currentPage === 'equipment' && (
          <CatalogPage
            mode="equipment"
            products={products}
            onAddToCart={(p) => handleAddToCart(p, 1)}
            onInspectProduct={setInspectedProduct}
          />
        )}

        {currentPage === 'prescriptions' && (
          <PrescriptionsPage
            user={user}
            onSignIn={handleSignIn}
            prescriptions={prescriptions}
            onSubmitPrescription={handleSubmitPrescription}
          />
        )}

        {currentPage === 'orders' && (
          <OrdersPage
            user={user}
            onSignIn={handleSignIn}
            orders={orders}
            onCancelOrder={handleCancelOrder}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'contact' && (
          <ContactPage user={user} onSignIn={handleSignIn} onSendMessage={handleSendMessage} />
        )}

        {currentPage === 'admin' && (
          <AdminPage
            user={user}
            isAdmin={adminActive}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            products={products}
            hasFirestoreProducts={firestoreProducts.length > 0}
            orders={orders}
            prescriptions={prescriptions}
            messages={messages}
            reviews={reviews}
            onSeedCatalog={handleSeedCatalog}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onUpdatePrescription={handleUpdatePrescription}
            onToggleMessageStatus={handleToggleMessageStatus}
            onToggleReviewVerified={handleToggleReviewVerified}
            onDeleteReview={handleDeleteReview}
          />
        )}
      </main>

      <Footer
        onNavigate={navigate}
        user={user}
        isAdmin={adminActive}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <ProductModal
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
        onAddToCart={handleAddToCart}
        onRequestPrescription={() => navigate('prescriptions')}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveFromCart}
        onClearCart={() => setCart([])}
        user={user}
        onSignIn={handleSignIn}
        onPlaceOrder={handlePlaceOrder}
        onViewOrders={() => navigate('orders')}
      />

      {toastText && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#0F2942] text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-2"
        >
          <Check className="w-4 h-4 text-[#0E9F58]" />
          <span>{toastText}</span>
        </div>
      )}
    </div>
  );
}
