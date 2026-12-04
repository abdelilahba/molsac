"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  ClipboardList,
  Plus,
  LogOut,
  Search,
  Clock,
  MessageCircle,
  Phone,
  Trash2,
  Edit,
  Loader2,
  Sparkles,
  Store,
  Star,
  Copy,
  Check,
  Truck,
  MapPin,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Send,
  FileText,
  User,
  PackageCheck,
  X,
  Eye,
  Flame,
  Bell,
  Tag,
  Percent,
  History,
  Images,
  KeyRound,
  ExternalLink,
} from "lucide-react";
import { Product, Order, OrderStatus, FlashPromo, StockAlert, TrackingStep } from "@/types";
import { getProductImage, parseProductImages } from "@/lib/images";
import { getProductDirectUrl, copyTextToClipboard } from "@/lib/share";
import ProductFormModal from "@/components/admin/ProductFormModal";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import PromoFormModal from "@/components/admin/PromoFormModal";
import ChangePasswordModal from "@/components/admin/ChangePasswordModal";

type AdminTab = "dashboard" | "products" | "orders" | "promos" | "alerts";

const ADMIN_PAGE_SIZE = 24;

interface ProductSummary {
  total: number;
  inStock: number;
  featured: number;
}

interface OrderSummary {
  total: number;
  PENDING: number;
  CONFIRMED: number;
  SHIPPED: number;
  DELIVERED: number;
  CANCELLED: number;
  deliveredRevenue: number;
}

export default function AdminPage() {
  const router = useRouter();

  // Authentication & Loading
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // Active Tab for iPhone navigation
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");

  // Data & Pagination
  const [products, setProducts] = useState<Product[]>([]);
  const [productSummary, setProductSummary] = useState<ProductSummary>({
    total: 0,
    inStock: 0,
    featured: 0,
  });
  const [productsTotal, setProductsTotal] = useState(0);
  const [productsHasMore, setProductsHasMore] = useState(false);
  const [isLoadingMoreProducts, setIsLoadingMoreProducts] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [recentPendingOrders, setRecentPendingOrders] = useState<Order[]>([]);
  const [orderSummary, setOrderSummary] = useState<OrderSummary>({
    total: 0,
    PENDING: 0,
    CONFIRMED: 0,
    SHIPPED: 0,
    DELIVERED: 0,
    CANCELLED: 0,
    deliveredRevenue: 0,
  });
  const [ordersTotal, setOrdersTotal] = useState(0);
  const [ordersHasMore, setOrdersHasMore] = useState(false);
  const [isLoadingMoreOrders, setIsLoadingMoreOrders] = useState(false);

  const [promos, setPromos] = useState<FlashPromo[]>([]);
  const [stockAlerts, setStockAlerts] = useState<StockAlert[]>([]);

  const hasInitialLoadedRef = useRef(false);

  // Filters
  const [productSearch, setProductSearch] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>("ALL");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("ALL");
  const [orderSearch, setOrderSearch] = useState("");

  // Modals
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const [promoToEdit, setPromoToEdit] = useState<FlashPromo | null>(null);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDeletingProduct, setIsDeletingProduct] = useState(false);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<Order | null>(null);

  // Tracking step form inside Order Details Modal
  const [newStepStatus, setNewStepStatus] = useState("CONFIRMED");
  const [newStepMessage, setNewStepMessage] = useState("");
  const [isAddingStep, setIsAddingStep] = useState(false);

  // Date formatter in Moroccan Arabic (Darija)
  const formatDateAr = (dateStr: string | Date) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("ar-MA", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return String(dateStr);
    }
  };

  // Instagram Story Link Copy State
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [adminToast, setAdminToast] = useState<string | null>(null);

  // 1. Check Authentication on Mount
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        const json = await res.json();
        if (!res.ok || !json.success) {
          router.replace("/admin/login");
          return;
        }
        setIsAuthLoading(false);
      } catch {
        router.replace("/admin/login");
      }
    }
    checkAuth();
  }, [router]);

  const fetchProductsPage = useCallback(
    async (offset: number, append: boolean, category: string, search: string) => {
      try {
        if (append) setIsLoadingMoreProducts(true);
        const params = new URLSearchParams({
          limit: String(ADMIN_PAGE_SIZE),
          offset: String(offset),
          summary: "true",
        });
        if (category && category !== "ALL") params.set("category", category);
        if (search.trim()) params.set("search", search.trim());

        const res = await fetch(`/api/products?${params.toString()}`);
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setProducts((prev) => (append ? [...prev, ...json.data] : json.data));
          setProductsTotal(typeof json.total === "number" ? json.total : json.data.length);
          setProductsHasMore(Boolean(json.hasMore));
          if (json.summary) {
            setProductSummary(json.summary);
          }
        }
      } catch (err) {
        console.error("Error loading paginated products:", err);
      } finally {
        if (append) setIsLoadingMoreProducts(false);
      }
    },
    []
  );

  const fetchOrdersPage = useCallback(
    async (offset: number, append: boolean, status: string, search: string) => {
      try {
        if (append) setIsLoadingMoreOrders(true);
        const params = new URLSearchParams({
          limit: String(ADMIN_PAGE_SIZE),
          offset: String(offset),
          summary: "true",
        });
        if (status && status !== "ALL") params.set("status", status);
        if (search.trim()) params.set("search", search.trim());

        const res = await fetch(`/api/orders?${params.toString()}`);
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setOrders((prev) => (append ? [...prev, ...json.data] : json.data));
          setOrdersTotal(typeof json.total === "number" ? json.total : json.data.length);
          setOrdersHasMore(Boolean(json.hasMore));
          if (json.summary) {
            setOrderSummary(json.summary);
          }
        }
      } catch (err) {
        console.error("Error loading paginated orders:", err);
      } finally {
        if (append) setIsLoadingMoreOrders(false);
      }
    },
    []
  );

  const refreshOrderSummaries = useCallback(async () => {
    try {
      const res = await fetch("/api/orders?status=PENDING&limit=3&summary=true");
      const json = await res.json();
      if (json.success) {
        if (Array.isArray(json.data)) setRecentPendingOrders(json.data);
        if (json.summary) setOrderSummary(json.summary);
      }
    } catch (err) {
      console.error("Error refreshing order summaries:", err);
    }
  }, []);

  // 2. Fetch Data
  const loadData = useCallback(async () => {
    try {
      const [, , pendingRes, promosRes, alertsRes] = await Promise.all([
        fetchProductsPage(0, false, productCategoryFilter, productSearch),
        fetchOrdersPage(0, false, orderStatusFilter, orderSearch),
        fetch("/api/orders?status=PENDING&limit=3"),
        fetch("/api/promos?all=true"),
        fetch("/api/stock-alerts"),
      ]);

      const pendingJson = await pendingRes.json();
      const promosJson = await promosRes.json();
      const alertsJson = await alertsRes.json();

      if (pendingJson.success && Array.isArray(pendingJson.data)) {
        setRecentPendingOrders(pendingJson.data);
      }
      if (promosJson.success && Array.isArray(promosJson.data)) {
        setPromos(promosJson.data);
      }
      if (alertsJson.success && Array.isArray(alertsJson.data)) {
        setStockAlerts(alertsJson.data);
      }
    } catch (err) {
      console.error("Error loading admin data:", err);
    }
  }, [
    fetchProductsPage,
    fetchOrdersPage,
    productCategoryFilter,
    productSearch,
    orderStatusFilter,
    orderSearch,
  ]);

  useEffect(() => {
    if (!isAuthLoading && !hasInitialLoadedRef.current) {
      hasInitialLoadedRef.current = true;
      loadData();
    }
  }, [isAuthLoading, loadData]);

  // Server-side filtered reload for Products
  useEffect(() => {
    if (!hasInitialLoadedRef.current) return;
    const timer = setTimeout(() => {
      fetchProductsPage(0, false, productCategoryFilter, productSearch);
    }, 220);
    return () => clearTimeout(timer);
  }, [productCategoryFilter, productSearch, fetchProductsPage]);

  // Server-side filtered reload for Orders
  useEffect(() => {
    if (!hasInitialLoadedRef.current) return;
    const timer = setTimeout(() => {
      fetchOrdersPage(0, false, orderStatusFilter, orderSearch);
    }, 220);
    return () => clearTimeout(timer);
  }, [orderStatusFilter, orderSearch, fetchOrdersPage]);

  // Handle Logout
  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/admin/login");
    } catch {
      router.replace("/admin/login");
    }
  };

  // Toggle inStock directly from the list
  const handleToggleStock = async (product: Product) => {
    try {
      const newStockStatus = !product.inStock;
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inStock: newStockStatus }),
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) => (p.id === product.id ? { ...p, inStock: newStockStatus } : p))
        );
        setProductSummary((prev) => ({
          ...prev,
          inStock: Math.max(0, prev.inStock + (newStockStatus ? 1 : -1)),
        }));
      }
    } catch (err) {
      console.error("Stock toggle error:", err);
    }
  };

  // Toggle featured (En Façade / Vitrine) directly from the list with 1 tap!
  const handleToggleFacade = async (product: Product) => {
    try {
      const newFacadeStatus = !product.featured;
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: newFacadeStatus }),
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) => (p.id === product.id ? { ...p, featured: newFacadeStatus } : p))
        );
        setProductSummary((prev) => ({
          ...prev,
          featured: Math.max(0, prev.featured + (newFacadeStatus ? 1 : -1)),
        }));
      }
    } catch (err) {
      console.error("Façade toggle error:", err);
    }
  };

  // Copy 1-Tap Direct Product Link for Instagram (/p/ID)
  const handleCopyStoryLink = async (product: Product) => {
    const url = getProductDirectUrl(product.id);
    await copyTextToClipboard(url);
    setCopiedId(product.id);
    setAdminToast(`تم نسخ رابط إنستغرام للسلعة #${product.id} (${product.nameAr || product.name}) !`);

    setTimeout(() => {
      setCopiedId(null);
    }, 2500);

    setTimeout(() => {
      setAdminToast(null);
    }, 4500);
  };

  // Update Order Status
  const handleUpdateOrderStatus = async (orderId: number, newStatus: OrderStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setOrders((prev) =>
            prev.map((o) => (o.id === orderId ? { ...o, ...json.data } : o))
          );
          setSelectedOrderDetails(json.data);
        } else {
          setOrders((prev) =>
            prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
          );
          setSelectedOrderDetails((prev) =>
            prev && prev.id === orderId ? { ...prev, status: newStatus } : prev
          );
        }
        const statusMsg: Record<string, string> = {
          CONFIRMED: "تم تأكيد الطلبية بنجاح 👍 (تسجلت فالتتبع)",
          SHIPPED: "تم تغيير الحالة: عند الليفرور في الطريق 🛵 (تسجلت فالتتبع)",
          DELIVERED: "تم تسجيل التوصيل واستلام الفلوس كاش ✅ (تسجلت فالتتبع)",
          CANCELLED: "تم إلغاء هاد الطلبية ❌ (تسجلت فالتتبع)",
          PENDING: "تمت إعادة الطلبية إلى قائمة الانتظار ↺",
        };
        setAdminToast(statusMsg[newStatus] || "تم تحديث حالة الطلبية بنجاح");
        setTimeout(() => setAdminToast(null), 3000);
        refreshOrderSummaries();
      }
    } catch (err) {
      console.error("Order update error:", err);
    }
  };

  // Add Custom Tracking Step
  const handleAddTrackingStep = async (orderId: number) => {
    if (!newStepMessage.trim()) return;
    setIsAddingStep(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/tracking`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStepStatus,
          message: newStepMessage.trim(),
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setNewStepMessage("");
        setAdminToast("تمت إضافة خطوة التتبع بنجاح 📍");
        setTimeout(() => setAdminToast(null), 3000);
        // Refresh orders
        loadData();
        // Update selectedOrderDetails steps
        setSelectedOrderDetails((prev) => {
          if (!prev) return null;
          const steps = prev.trackingSteps || [];
          return {
            ...prev,
            status: newStepStatus,
            trackingSteps: [...steps, json.data],
          };
        });
      }
    } catch (err) {
      console.error("Error adding tracking step:", err);
    } finally {
      setIsAddingStep(false);
    }
  };

  // Toggle Promo Active
  const handleTogglePromoActive = async (promo: FlashPromo) => {
    try {
      const newStatus = !promo.isActive;
      const res = await fetch(`/api/promos/${promo.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: newStatus }),
      });
      if (res.ok) {
        setPromos((prev) =>
          prev.map((p) => (p.id === promo.id ? { ...p, isActive: newStatus } : p))
        );
        setAdminToast(newStatus ? "تم تفعيل العرض بنجاح 🔥" : "تم توقيف العرض مؤقتاً ⏸️");
        setTimeout(() => setAdminToast(null), 2500);
      }
    } catch (err) {
      console.error("Error toggling promo:", err);
    }
  };

  // Delete Promo
  const handleDeletePromo = async (promoId: number) => {
    if (!confirm("واش متأكد باغي تمسح هاد العرض الترويجي نهائياً؟")) return;
    try {
      const res = await fetch(`/api/promos/${promoId}`, { method: "DELETE" });
      if (res.ok) {
        setPromos((prev) => prev.filter((p) => p.id !== promoId));
        setAdminToast("تم مسح العرض بنجاح 🗑️");
        setTimeout(() => setAdminToast(null), 2500);
      }
    } catch (err) {
      console.error("Error deleting promo:", err);
    }
  };

  // Notify Stock Alert
  const handleNotifyStockAlert = async (alert: StockAlert) => {
    try {
      const res = await fetch("/api/stock-alerts/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertId: alert.id }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setStockAlerts((prev) =>
          prev.map((a) => (a.id === alert.id ? { ...a, notified: true } : a))
        );
        setAdminToast("تم تسجيل إشعار الكليانة بنجاح ✅");
        setTimeout(() => setAdminToast(null), 2500);
      }
    } catch (err) {
      console.error("Error notifying alert:", err);
    }
  };

  // Get WhatsApp alert message for a stock alert
  const getStockAlertWhatsAppUrl = (alert: StockAlert) => {
    const rawPhone = alert.customerPhone.replace(/^0/, "212").replace(/[^0-9]/g, "");
    const prodName = alert.product?.nameAr || alert.product?.name || "الموديل";
    const msg = `السلام عليكم لالة 🌸\n\nبشرى سارة من *بوتيك بيدان* ✨\nالموديل اللي كنتي طلبتي منا إشعار عليه: *${prodName}* رجع متوفر دابا فالمخزون !\n\nمرحباً بك تطلبي مباشرة عبر الموقع أو التطبيق مع التوصيل السريع لجميع المدن.`;
    return `https://wa.me/${rawPhone}?text=${encodeURIComponent(msg)}`;
  };

  // Delete Product
  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setIsDeletingProduct(true);
    try {
      const res = await fetch(`/api/products/${productToDelete.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const deleted = productToDelete;
        setProducts((prev) => prev.filter((p) => p.id !== deleted.id));
        setProductsTotal((prev) => Math.max(0, prev - 1));
        setProductSummary((prev) => ({
          total: Math.max(0, prev.total - 1),
          inStock: deleted.inStock ? Math.max(0, prev.inStock - 1) : prev.inStock,
          featured: deleted.featured ? Math.max(0, prev.featured - 1) : prev.featured,
        }));
        setProductToDelete(null);
      }
    } catch (err) {
      console.error("Delete error:", err);
    } finally {
      setIsDeletingProduct(false);
    }
  };

  // Delete Order
  const handleDeleteOrder = async (orderId: number) => {
    if (!confirm("واش متأكد باغي تمسح هاد الطلبية من السيستيم ؟")) return;
    try {
      const res = await fetch(`/api/orders/${orderId}`, { method: "DELETE" });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
        setOrdersTotal((prev) => Math.max(0, prev - 1));
        if (selectedOrderDetails?.id === orderId) {
          setSelectedOrderDetails(null);
        }
        setAdminToast("تم مسح الطلبية من السيستيم بنجاح.");
        setTimeout(() => setAdminToast(null), 3000);
        refreshOrderSummaries();
      }
    } catch (err) {
      console.error("Error deleting order:", err);
    }
  };

  // Copy Delivery Slip for Courier (WhatsApp ready)
  const handleCopyCourierSlip = (order: Order) => {
    const total = (order.product?.price || 0) * (order.quantity || 1);
    const prodName = order.product?.nameAr || order.product?.name || "صاك / حذاء";
    const text = `📦 ورقة التوصيل (BON DE LIVRAISON) - بوتيك بيدان
━━━━━━━━━━━━━━━━━━━━
• رقم الطلبية : #CMD-${order.id}
• الكليانة : ${order.customerName}
• نمرة التيليفون : ${order.customerPhone}
• المدينة والعنوان : ${order.notes || "المغرب"}
• السلعة المطلوبة : ${prodName} (الكمية: ${order.quantity})
• المبلغ الواجب استخلاصه : ${total} درهم (الدفع نقداً كاش عند الاستلام COD)
━━━━━━━━━━━━━━━━━━━━
بوتيك بيدان • متجر إلكتروني 100% للتوصيل بالمغرب (0712-128124)`;

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
    }
    setAdminToast(`📋 تم نسخ ورقة الليفرور للطلبية #${order.id} !`);
    setTimeout(() => setAdminToast(null), 3500);
  };

  // Pre-filled WhatsApp link for customer
  const getCustomerWhatsAppUrl = (order: Order) => {
    const cleanPhone = order.customerPhone.replace(/[^0-9]/g, "");
    const waPhone = cleanPhone.startsWith("0")
      ? "212" + cleanPhone.substring(1)
      : cleanPhone.startsWith("212")
      ? cleanPhone
      : "212" + cleanPhone;

    const total = (order.product?.price || 0) * (order.quantity || 1);
    const prodTitle = order.product?.nameAr || order.product?.name || "السلعة المختارة";
    const msg = `السلام عليكم أختي ${order.customerName}، معاك بوتيك بيدان ✨\n\nكنتواصلو معاك بخصوص الطلبية ديالك رقم #${order.id} :\n• الموديل : ${prodTitle}\n• الثمن : ${total} درهم\n• ${order.notes ? `العنوان/المدينة : ${order.notes}` : ""}\n\nواش نأكدو ليك الإرسال دابا مع الليفرور إن شاء الله ؟ وشكراً بزاف على ثقتك فينا !`;

    return `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`;
  };

  // Server-side filtered and paginated products/orders are stored directly in `products` and `orders`.

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-[#0d0a08] flex flex-col items-center justify-center text-[#d4af37]">
        <Loader2 className="w-10 h-10 animate-spin mb-4" />
        <p className="text-sm font-semibold tracking-widest">
          جاري تحميل فضاء إدارة بوتيك بيدان...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d0a08] text-[#f6f3ee] pb-24 sm:pb-12">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-[#120e0b]/95 backdrop-blur-md text-[#f6f3ee] border-b border-[#d4af37]/25 px-4 py-3.5 shadow-xl">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-[#d4af37] bg-black/40 shrink-0">
              <Image src="/images/logo-bidan.png" alt="Logo" fill className="object-cover" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif-luxury font-bold text-base sm:text-lg text-[#fbf8f3] tracking-wider">
                  إدارة بوتيك بيدان
                </h1>
                <span className="text-[10px] bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/35 px-2 py-0.5 rounded-full font-bold">
                  المغرب 🇲🇦
                </span>
              </div>
              <p className="text-[11px] text-[#c5a880]/80">
                متجر إلكتروني 100% • مخزون افتراضي
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsPasswordModalOpen(true)}
              className="p-2 sm:px-3 sm:py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[#d4af37] border border-[#d4af37]/25 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              title="تغيير كلمة السر"
            >
              <KeyRound className="w-4 h-4" />
              <span className="hidden sm:inline">كلمة السر</span>
            </button>

            <Link
              href="/"
              target="_blank"
              className="p-2 sm:px-3 sm:py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[#d4af37] border border-[#d4af37]/25 text-xs font-semibold flex items-center gap-1.5 transition-all"
              title="مشاهدة المتجر للعموم"
            >
              <Store className="w-4 h-4" />
              <span className="hidden sm:inline">المتجر أونلاين</span>
            </Link>

            <button
              onClick={handleLogout}
              className="p-2 sm:px-3 sm:py-1.5 rounded-full bg-rose-950/60 hover:bg-rose-900 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              title="تسجيل الخروج"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">خروج</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* TAB 1: DASHBOARD (APERÇU) */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-[#17120e] via-[#221812] to-[#17120e] rounded-[32px] p-6 sm:p-8 text-[#f6f3ee] border border-[#d4af37]/35 shadow-2xl relative overflow-hidden">
              <div className="absolute right-0 top-0 w-64 h-64 bg-[#d4af37]/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 border border-[#d4af37]/35 text-[#d4af37] text-xs font-semibold mb-3">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>لوحة التحكم المباشرة • مخزون أونلاين</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold font-serif-luxury text-[#fbf8f3] tracking-wide">
                  السلام عليكم ! مرحباً بك في فضاء إدارة بوتيك بيدان
                </h2>
                <p className="text-xs sm:text-sm text-[#e8e0d5]/80 mt-1 max-w-xl font-light leading-relaxed">
                  زيد الصاك ولا الصباط الجديد نيشان بتصويرة التيليفون وتبّع طلبيات الكليانات أول بأول.
                </p>

                {/* Big Action Button for iPhone */}
                <div className="mt-6">
                  <button
                    onClick={() => {
                      setProductToEdit(null);
                      setIsProductModalOpen(true);
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4.5 rounded-full bg-gold-metallic text-[#0d0a08] font-bold text-sm sm:text-base uppercase tracking-wider shadow-[0_10px_25px_rgba(212,175,55,0.3)] hover:opacity-95 transition-all cursor-pointer active:scale-95"
                  >
                    <Plus className="w-5 h-5 stroke-[2.5]" />
                    <span>➕ زيد سلعة جديدة (تصويرة 📸)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4" dir="rtl">
              <div
                onClick={() => setActiveTab("products")}
                className="bg-[#17120e] p-5 rounded-2xl border border-[#d4af37]/25 shadow-lg cursor-pointer hover:border-[#d4af37] transition-all"
              >
                <div className="flex items-center justify-between text-xs text-[#c5a880] font-bold mb-1">
                  <span>مجموع السلعة</span>
                  <ShoppingBag className="w-4 h-4 text-[#d4af37]" />
                </div>
                <div className="text-3xl font-bold font-serif-luxury text-[#fbf8f3]">
                  {productSummary.total}
                </div>
                <div className="text-[11px] text-emerald-400 font-semibold mt-1">
                  {productSummary.inStock} متوفر أونلاين
                </div>
              </div>

              <div
                onClick={() => setActiveTab("orders")}
                className="bg-[#17120e] p-5 rounded-2xl border border-[#d4af37]/25 shadow-lg cursor-pointer hover:border-[#d4af37] transition-all relative overflow-hidden"
              >
                {orderSummary.PENDING > 0 && (
                  <span className="absolute top-2.5 start-2.5 w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                )}
                <div className="flex items-center justify-between text-xs text-[#c5a880] font-bold mb-1">
                  <span>خاصها التأكيد</span>
                  <Clock className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-3xl font-bold font-serif-luxury text-amber-400">
                  {orderSummary.PENDING}
                </div>
                <div className="text-[11px] text-amber-300/80 font-semibold mt-1">
                  طلبيات جداد كيتسناو
                </div>
              </div>

              <div
                onClick={() => setActiveTab("orders")}
                className="col-span-2 sm:col-span-1 bg-[#17120e] p-5 rounded-2xl border border-[#d4af37]/25 shadow-lg cursor-pointer hover:border-[#d4af37] transition-all"
              >
                <div className="flex items-center justify-between text-xs text-[#c5a880] font-bold mb-1">
                  <span>مجموع الطلبيات</span>
                  <ClipboardList className="w-4 h-4 text-[#d4af37]" />
                </div>
                <div className="text-3xl font-bold font-serif-luxury text-[#fbf8f3]">
                  {orderSummary.total}
                </div>
                <div className="text-[11px] text-[#e8e0d5]/60 font-semibold mt-1">
                  {orderSummary.DELIVERED} واصلة ومخلصة
                </div>
              </div>
            </div>

            {/* Quick Pending Orders Feed */}
            <div className="bg-[#17120e] rounded-[28px] p-6 border border-[#d4af37]/25 shadow-xl" dir="rtl">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <h3 className="font-bold text-base text-[#fbf8f3] font-serif-luxury">
                    آخر الطلبيات لي وصلو
                  </h3>
                </div>
                <button
                  onClick={() => setActiveTab("orders")}
                  className="text-xs text-[#d4af37] hover:underline font-bold cursor-pointer"
                >
                  شوف كلشي ←
                </button>
              </div>

              {recentPendingOrders.length === 0 ? (
                <div className="text-center py-10 text-xs text-[#e8e0d5]/50">
                  ما كاين حتى شي طلبية جديدة كتسنى التأكيد دابا.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {recentPendingOrders.slice(0, 3).map((order) => {
                    return (
                      <div
                        key={order.id}
                        className="p-4 rounded-2xl bg-[#0f0b08] border border-[#d4af37]/25 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="w-14 h-14 rounded-xl overflow-hidden relative bg-black border border-[#d4af37]/30 shrink-0">
                            <Image
                              src={getProductImage(order.product?.images)}
                              alt={order.product?.name || "السلعة"}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <div className="font-bold text-sm text-[#fbf8f3]">
                              {order.customerName}
                            </div>
                            <div className="text-xs text-[#e8e0d5]/80">
                              {order.product?.nameAr || order.product?.name} •{" "}
                              <span className="font-bold text-[#d4af37]">
                                {(order.product?.price || 0) * (order.quantity || 1)} درهم
                              </span>
                            </div>
                            {order.notes && (
                              <p className="text-[11px] text-amber-300/90 italic mt-0.5">
                                « {order.notes} »
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          <button
                            onClick={() => setSelectedOrderDetails(order)}
                            className="px-3 py-1.5 rounded-xl bg-gold-metallic/20 text-[#d4af37] border border-[#d4af37]/40 text-xs font-bold flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
                            title="تفاصيل الطلبية"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>تفاصيل 👁️</span>
                          </button>

                          <a
                            href={getCustomerWhatsAppUrl(order)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>واتساب</span>
                          </a>

                          <button
                            onClick={() => handleUpdateOrderStatus(order.id, "CONFIRMED")}
                            className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer active:scale-95 transition-all shadow-sm"
                          >
                            تأكيد 👍
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS (السلعة والمنتجات) */}
        {activeTab === "products" && (
          <div className="space-y-5" dir="rtl">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#d4af37] absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="قلّب على شي صاك، صباط، شال..."
                  className="w-full ps-11 pe-4 py-3 rounded-2xl bg-[#17120e] border border-[#d4af37]/30 text-sm text-[#f6f3ee] placeholder-[#e8e0d5]/40 focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* 1-Tap Façade Filter */}
                <button
                  type="button"
                  onClick={() =>
                    setProductCategoryFilter(productCategoryFilter === "FACADE" ? "ALL" : "FACADE")
                  }
                  className={`px-3.5 py-3 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                    productCategoryFilter === "FACADE"
                      ? "bg-amber-400 text-black shadow-md font-extrabold"
                      : "bg-[#17120e] text-amber-300 border border-amber-400/40 hover:bg-amber-400/10"
                  }`}
                  title="عرض السلعة لي معروضة فالواجهة الرئيسية"
                >
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>فالواجهة ({productSummary.featured})</span>
                </button>

                <select
                  value={productCategoryFilter}
                  onChange={(e) => setProductCategoryFilter(e.target.value)}
                  className="px-4 py-3 rounded-2xl bg-[#17120e] border border-[#d4af37]/30 text-xs font-bold text-[#d4af37] focus:outline-none"
                >
                  <option value="ALL">جميع الأصناف</option>
                  <option value="FACADE">⭐ فالواجهة (الرئيسية)</option>
                  <option value="SAC">👜 حقائب (صاك)</option>
                  <option value="CHAUSSURE">👠 أحذية (صبابط)</option>
                  <option value="CHALE">🧣 شيلان</option>
                  <option value="FOULARD">🧕 سباني</option>
                  <option value="ACCESSOIRE">💍 إكسسوارات ومجوهرات</option>
                </select>

                <button
                  onClick={() => {
                    setProductToEdit(null);
                    setIsProductModalOpen(true);
                  }}
                  className="px-5 py-3 rounded-2xl bg-gold-metallic text-[#0d0a08] font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md cursor-pointer whitespace-nowrap active:scale-95"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>إضافة سلعة ➕</span>
                </button>
              </div>
            </div>

            {/* Instagram Story Link Tip */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#241328] via-[#17120e] to-[#241328] border border-purple-500/40 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">📸</span>
                <span className="text-[#e8e0d5]/90">
                  <strong className="text-purple-300 font-bold">خاص بستوري Instagram :</strong> كليكي على <strong className="text-white">« رابط ستوري »</strong> تحت أي سلعة، ولصقها فـ Sticker ديال <strong className="text-amber-300">« Lien »</strong> فـ إنستغرام. الكليانة كتكليكي وكتدخل نيشان للسلعة فالمتجر !
                </span>
              </div>
            </div>

            {/* Products Grid */}
            {products.length === 0 ? (
              <div className="bg-[#17120e] rounded-3xl p-12 text-center text-xs text-[#e8e0d5]/60 border border-[#d4af37]/20">
                ما لقينا حتى شي سلعة بهاد البحث.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.map((product) => {
                  const prodImages = parseProductImages(product.images);
                  const mainImg = prodImages[0] || "/images/logo-bidan.png";

                  return (
                  <div
                    key={product.id}
                    className="bg-[#17120e] rounded-2xl p-4 border border-[#d4af37]/25 shadow-lg flex flex-col justify-between"
                  >
                    <div className="flex gap-3.5">
                      <div className="w-20 h-20 rounded-xl overflow-hidden relative bg-black border border-[#d4af37]/30 shrink-0">
                        <Image
                          src={mainImg}
                          alt={product.name}
                          fill
                          unoptimized={mainImg.startsWith("data:")}
                          className="object-cover"
                        />
                        {prodImages.length > 1 && (
                          <span className="absolute bottom-1 end-1 px-1.5 py-0.5 rounded-md bg-black/80 text-[#d4af37] border border-[#d4af37]/40 text-[9px] font-bold flex items-center gap-0.5 backdrop-blur-sm">
                            <Images className="w-2.5 h-2.5" />
                            <span>{prodImages.length}</span>
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white/10 text-[#d4af37]">
                            {product.category}
                          </span>
                          <span className="text-base font-bold text-[#f5d67b] font-sans tabular-nums">
                            {product.price} درهم
                          </span>
                        </div>
                        <h4 className="font-bold text-sm text-[#fbf8f3] truncate font-serif-luxury">
                          {product.nameAr || product.name}
                        </h4>
                        {product.nameAr && product.name && (
                          <p className="text-xs text-[#c5a880]/70 truncate font-mono">
                            {product.name}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 pt-3 border-t border-[#d4af37]/15 flex items-center justify-between gap-1.5 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleToggleStock(product)}
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-full cursor-pointer transition-all ${
                            product.inStock
                              ? "bg-emerald-950/80 text-emerald-300 border border-emerald-500/40"
                              : "bg-rose-950/80 text-rose-300 border border-rose-500/40"
                          }`}
                        >
                          {product.inStock ? "● متوفر فالمحل" : "○ سالا من الستوك"}
                        </button>

                        {/* 1-Tap Façade Toggle */}
                        <button
                          onClick={() => handleToggleFacade(product)}
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-full cursor-pointer transition-all flex items-center gap-1 ${
                            product.featured
                              ? "bg-amber-400 text-black shadow-sm font-extrabold"
                              : "bg-white/5 text-[#c5a880]/70 border border-white/10 hover:border-amber-400/50"
                          }`}
                          title={
                            product.featured
                              ? "معروض فالواجهة (كليكي باش تحيدو)"
                              : "كليكي باش تعرضو فالواجهة الرئيسية"
                          }
                        >
                          <Star
                            className={`w-3 h-3 ${product.featured ? "fill-black text-black" : ""}`}
                          />
                          <span>{product.featured ? "⭐ فالواجهة" : "☆ ماشي فالواجهة"}</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {/* 1-Tap Direct Instagram Link Copy */}
                        <button
                          onClick={() => handleCopyStoryLink(product)}
                          className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                            copiedId === product.id
                              ? "bg-emerald-600 text-white border-emerald-500 shadow-md"
                              : "bg-purple-950/50 hover:bg-purple-900/70 text-purple-200 border-purple-500/40"
                          }`}
                          title="نسخ الرابط المباشر للسلعة لنشره في Instagram (Story / Post / Bio)"
                        >
                          {copiedId === product.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-white" />
                              <span className="text-[10px]">تم النسخ !</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-purple-300" />
                              <span className="text-[10px]">رابط إنستغرام</span>
                            </>
                          )}
                        </button>

                        <a
                          href={`/p/${product.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#c5a880] border border-white/15 text-xs font-semibold"
                          title="فتح صفحة السلعة فالموقع"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>

                        <button
                          onClick={() => {
                            setProductToEdit(product);
                            setIsProductModalOpen(true);
                          }}
                          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#d4af37] border border-[#d4af37]/30 text-xs font-semibold cursor-pointer"
                          title="تعديل السلعة"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setProductToDelete(product)}
                          className="p-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-500/30 text-xs font-semibold cursor-pointer"
                          title="مسح السلعة"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                  );
                })}
                </div>

                {productsHasMore && (
                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      disabled={isLoadingMoreProducts}
                      onClick={() =>
                        fetchProductsPage(
                          products.length,
                          true,
                          productCategoryFilter,
                          productSearch
                        )
                      }
                      className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#17120e] hover:bg-[#221912] border border-[#d4af37]/40 text-[#d4af37] font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-60 active:scale-95"
                    >
                      {isLoadingMoreProducts ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                      <span>
                        عرض المزيد من السلعة ({products.length} من أصل {productsTotal})
                      </span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* TAB 3: ORDERS (الطلبيات) - بالدارجة المغربية */}
        {activeTab === "orders" && (
          <div className="space-y-4" dir="rtl">
            {/* Quick Financial & Operational KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div
                onClick={() => setOrderStatusFilter("PENDING")}
                className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden active:scale-98 ${
                  orderStatusFilter === "PENDING"
                    ? "bg-amber-500/15 border-amber-400 shadow-md"
                    : "bg-[#17120e] border-[#d4af37]/25 hover:border-amber-400/50"
                }`}
              >
                {orderSummary.PENDING > 0 && (
                  <span className="absolute top-2.5 start-2.5 w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                )}
                <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>خاص التأكيد</span>
                </div>
                <div className="text-2xl sm:text-3xl font-bold font-serif-luxury text-amber-400">
                  {orderSummary.PENDING}
                </div>
                <div className="text-[10px] text-[#e8e0d5]/60 mt-0.5">طلبيات جداد كيتسناو</div>
              </div>

              <div
                onClick={() => setOrderStatusFilter("CONFIRMED")}
                className={`p-4 rounded-2xl border transition-all cursor-pointer active:scale-98 ${
                  orderStatusFilter === "CONFIRMED"
                    ? "bg-blue-500/15 border-blue-400 shadow-md"
                    : "bg-[#17120e] border-[#d4af37]/25 hover:border-blue-400/50"
                }`}
              >
                <div className="text-[11px] font-bold text-blue-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>مأكدة للتوجاد</span>
                </div>
                <div className="text-2xl sm:text-3xl font-bold font-serif-luxury text-blue-400">
                  {orderSummary.CONFIRMED}
                </div>
                <div className="text-[10px] text-[#e8e0d5]/60 mt-0.5">قيد التجهيز</div>
              </div>

              <div
                onClick={() => setOrderStatusFilter("SHIPPED")}
                className={`p-4 rounded-2xl border transition-all cursor-pointer active:scale-98 ${
                  orderStatusFilter === "SHIPPED"
                    ? "bg-purple-500/15 border-purple-400 shadow-md"
                    : "bg-[#17120e] border-[#d4af37]/25 hover:border-purple-400/50"
                }`}
              >
                <div className="text-[11px] font-bold text-purple-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5" />
                  <span>مع الليفرور</span>
                </div>
                <div className="text-2xl sm:text-3xl font-bold font-serif-luxury text-purple-400">
                  {orderSummary.SHIPPED}
                </div>
                <div className="text-[10px] text-[#e8e0d5]/60 mt-0.5">فالطريق للكليانات</div>
              </div>

              <div
                onClick={() => setOrderStatusFilter("DELIVERED")}
                className={`p-4 rounded-2xl border transition-all cursor-pointer active:scale-98 ${
                  orderStatusFilter === "DELIVERED"
                    ? "bg-emerald-500/15 border-emerald-400 shadow-md"
                    : "bg-[#17120e] border-[#d4af37]/25 hover:border-emerald-400/50"
                }`}
              >
                <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <PackageCheck className="w-3.5 h-3.5" />
                  <span>المقبوض كاش</span>
                </div>
                <div className="text-2xl sm:text-3xl font-bold font-serif-luxury text-emerald-400">
                  {orderSummary.deliveredRevenue} درهم
                </div>
                <div className="text-[10px] text-emerald-400/70 mt-0.5">{orderSummary.DELIVERED} كوليات واصلين ومخلصين</div>
              </div>
            </div>

            {/* Search Bar & Refresh */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#d4af37] absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="قلّب بالسمية، نمرة التيليفون، المدينة (الدار البيضاء، الرباط، طنجة...)، السلعة..."
                  className="w-full ps-11 pe-10 py-3 rounded-2xl bg-[#17120e] border border-[#d4af37]/30 text-xs sm:text-sm text-[#f6f3ee] placeholder-[#e8e0d5]/40 focus:outline-none focus:border-[#d4af37]"
                />
                {orderSearch && (
                  <button
                    onClick={() => setOrderSearch("")}
                    className="absolute end-3.5 top-1/2 -translate-y-1/2 text-[#e8e0d5]/60 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                onClick={loadData}
                className="px-4 py-3 rounded-2xl bg-[#17120e] border border-[#d4af37]/30 text-xs font-bold text-[#d4af37] hover:bg-white/5 flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap active:scale-95 shadow-sm"
                title="تحيين اللائحة"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>تحديث 🔄</span>
              </button>
            </div>

            {/* Status Filter Tabs with Counts */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {[
                { key: "ALL", label: `جميع الطلبيات (${orderSummary.total})` },
                { key: "PENDING", label: `🟡 خاص التأكيد (${orderSummary.PENDING})` },
                { key: "CONFIRMED", label: `🔵 مأكدة (${orderSummary.CONFIRMED})` },
                { key: "SHIPPED", label: `🟣 عند الليفرور (${orderSummary.SHIPPED})` },
                { key: "DELIVERED", label: `🟢 واصلة ومخلصة (${orderSummary.DELIVERED})` },
                { key: "CANCELLED", label: `🔴 ملغية (${orderSummary.CANCELLED})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setOrderStatusFilter(tab.key)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer active:scale-95 ${
                    orderStatusFilter === tab.key
                      ? "bg-gold-metallic text-[#0d0a08] shadow-md font-bold"
                      : "bg-[#17120e] text-[#e8e0d5]/70 border border-[#d4af37]/25 hover:border-[#d4af37]/60"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Orders List */}
            {orders.length === 0 ? (
              <div className="bg-[#17120e] rounded-3xl p-12 text-center text-xs text-[#e8e0d5]/60 border border-[#d4af37]/20">
                {orderSearch ? "ما كاين حتى شي طلبية فهاد البحث." : "ما كاين حتى شي طلبية فهاد القسم دابا."}
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {orders.map((order) => {
                  const unitPrice = order.product?.price || 0;
                  const total = unitPrice * (order.quantity || 1);
                  const orderDate = formatDateAr(order.createdAt);

                  return (
                    <div
                      key={order.id}
                      className="bg-[#17120e] rounded-2xl p-4 sm:p-5 border border-[#d4af37]/25 shadow-xl space-y-4 transition-all hover:border-[#d4af37]/50"
                    >
                      {/* Top Header: ID, Date, Delivery type & Status badge */}
                      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[#d4af37]/15">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black px-2.5 py-1 rounded-lg bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30">
                            #CMD-{order.id}
                          </span>
                          <span className="text-[11px] text-[#e8e0d5]/60 flex items-center gap-1 font-medium">
                            <Clock className="w-3 h-3 text-[#d4af37]/70" />
                            {orderDate}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-300 border border-purple-500/30">
                            🚚 توصيل المغرب (COD)
                          </span>
                        </div>

                        {/* Status Badge */}
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5 ${
                              order.status === "PENDING"
                                ? "bg-amber-950/80 text-amber-300 border border-amber-500/40"
                                : order.status === "CONFIRMED"
                                ? "bg-blue-950/80 text-blue-300 border border-blue-500/40"
                                : order.status === "SHIPPED"
                                ? "bg-purple-950/80 text-purple-300 border border-purple-500/40"
                                : order.status === "DELIVERED"
                                ? "bg-emerald-950/80 text-emerald-300 border border-emerald-500/40"
                                : "bg-rose-950/80 text-rose-300 border border-rose-500/40"
                            }`}
                          >
                            {order.status === "PENDING" && <Clock className="w-3 h-3" />}
                            {order.status === "CONFIRMED" && <CheckCircle2 className="w-3 h-3" />}
                            {order.status === "SHIPPED" && <Truck className="w-3 h-3" />}
                            {order.status === "DELIVERED" && <PackageCheck className="w-3 h-3" />}
                            {order.status === "CANCELLED" && <XCircle className="w-3 h-3" />}
                            <span>
                              {order.status === "PENDING"
                                ? "خاص التأكيد 🟡"
                                : order.status === "CONFIRMED"
                                ? "مأكدة 👍"
                                : order.status === "SHIPPED"
                                ? "فالطريق مع الليفرور 🛵"
                                : order.status === "DELIVERED"
                                ? "واصلة ومخلصة ✅"
                                : "ملغية ❌"}
                            </span>
                          </span>
                        </div>
                      </div>

                      {/* Main Info: Customer & Product Side by Side or stacked */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {/* Customer Info */}
                        <div className="bg-black/30 rounded-xl p-3 border border-[#d4af37]/15 space-y-1.5">
                          <div className="text-[10px] font-bold text-[#d4af37] uppercase tracking-wider flex items-center gap-1">
                            <User className="w-3 h-3" />
                            <span>معلومات الكليانة والتوصيل</span>
                          </div>
                          <div className="font-bold text-sm text-[#fbf8f3] font-serif-luxury">
                            {order.customerName}
                          </div>
                          <div className="flex items-center gap-3 text-xs">
                            <a
                              href={`tel:${order.customerPhone}`}
                              className="text-[#d4af37] font-semibold flex items-center gap-1 hover:underline"
                              dir="ltr"
                            >
                              <Phone className="w-3 h-3" />
                              <span>{order.customerPhone}</span>
                            </a>
                          </div>
                          {order.notes && (
                            <div className="text-xs text-[#e8e0d5]/80 pt-1 border-t border-[#d4af37]/10 flex items-start gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#d4af37] shrink-0 mt-0.5" />
                              <span className="line-clamp-2">{order.notes}</span>
                            </div>
                          )}
                        </div>

                        {/* Product Summary */}
                        <div className="bg-black/30 rounded-xl p-3 border border-[#d4af37]/15 flex items-center gap-3">
                          <div className="w-16 h-16 rounded-xl overflow-hidden relative bg-black border border-[#d4af37]/30 shrink-0">
                            <Image
                              src={getProductImage(order.product?.images)}
                              alt={order.product?.name || "السلعة"}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[10px] text-[#e8e0d5]/60 uppercase tracking-wider">
                              {order.product?.category || "صاك / حذاء"}
                            </div>
                            <div className="font-bold text-xs sm:text-sm text-[#fbf8f3] truncate font-serif-luxury">
                              {order.product?.nameAr || order.product?.name || "سلعة بوتيك بيدان"}
                            </div>
                            <div className="text-xs text-[#e8e0d5]/80 mt-0.5 flex items-center justify-between">
                              <span>الكمية: <strong className="text-white">{order.quantity}</strong></span>
                              <span className="font-bold text-[#f5d67b] font-sans tabular-nums text-sm">
                                {total} درهم
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Quick Communication & Delivery Actions (1-Tap Buttons) */}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          onClick={() => setSelectedOrderDetails(order)}
                          className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-gold-metallic hover:opacity-95 text-[#0d0a08] text-xs font-black flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
                          title="عرض كافة تفاصيل الطلبية"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>تفاصيل الطلبية 👁️</span>
                        </button>

                        <a
                          href={getCustomerWhatsAppUrl(order)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>واتساب</span>
                        </a>

                        <a
                          href={`tel:${order.customerPhone}`}
                          className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-[#f6f3ee] border border-white/20 text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#d4af37]" />
                          <span>عيط ليها</span>
                        </a>

                        <button
                          onClick={() => handleCopyCourierSlip(order)}
                          className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-[#17120e] hover:bg-[#d4af37]/10 text-[#d4af37] border border-[#d4af37]/40 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                          title="نسخ ورقة التوصيل لليفرور في الواتساب"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>ورقة الليفرور</span>
                        </button>

                        <button
                          onClick={() => handleDeleteOrder(order.id)}
                          className="p-2 rounded-xl text-rose-400/60 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition-all ms-auto"
                          title="مسح الطلبية"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Smart Status Workflow Progression */}
                      <div className="pt-3 border-t border-[#d4af37]/15 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-[#e8e0d5]/60 font-medium">بدّل الحالة دابا :</span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {order.status !== "CONFIRMED" && (
                            <button
                              onClick={() => handleUpdateOrderStatus(order.id, "CONFIRMED")}
                              className="px-3 py-1.5 rounded-lg bg-blue-950/60 border border-blue-500/40 text-blue-300 text-xs font-bold hover:bg-blue-900/50 cursor-pointer active:scale-95 transition-all"
                            >
                              تأكيد 👍
                            </button>
                          )}

                          {order.status !== "SHIPPED" && (
                            <button
                              onClick={() => handleUpdateOrderStatus(order.id, "SHIPPED")}
                              className="px-3 py-1.5 rounded-lg bg-purple-950/60 border border-purple-500/40 text-purple-300 text-xs font-bold hover:bg-purple-900/50 cursor-pointer active:scale-95 transition-all"
                            >
                              مع الليفرور 🛵
                            </button>
                          )}

                          {order.status !== "DELIVERED" && (
                            <button
                              onClick={() => handleUpdateOrderStatus(order.id, "DELIVERED")}
                              className="px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-bold hover:bg-emerald-900/50 cursor-pointer active:scale-95 transition-all shadow-sm"
                            >
                              وصلات وتخلصات ✅
                            </button>
                          )}

                          {order.status !== "CANCELLED" && (
                            <button
                              onClick={() => handleUpdateOrderStatus(order.id, "CANCELLED")}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-950/40 border border-rose-500/30 text-rose-400 text-xs font-bold hover:bg-rose-900/40 cursor-pointer active:scale-95 transition-all"
                            >
                              إلغاء ❌
                            </button>
                          )}

                          {order.status === "CANCELLED" && (
                            <button
                              onClick={() => handleUpdateOrderStatus(order.id, "PENDING")}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-950/40 border border-amber-500/30 text-amber-300 text-xs font-bold hover:bg-amber-900/40 cursor-pointer active:scale-95 transition-all"
                            >
                              رجع للانتظار ↺
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                </div>

                {ordersHasMore && (
                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      disabled={isLoadingMoreOrders}
                      onClick={() =>
                        fetchOrdersPage(orders.length, true, orderStatusFilter, orderSearch)
                      }
                      className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#17120e] hover:bg-[#221912] border border-[#d4af37]/40 text-[#d4af37] font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-60 active:scale-95"
                    >
                      {isLoadingMoreOrders ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                      <span>
                        عرض المزيد من الطلبيات ({orders.length} من أصل {ordersTotal})
                      </span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* TAB 4: FLASH PROMOS (عروض البرومو فلاش) */}
        {activeTab === "promos" && (
          <div className="space-y-6" dir="rtl">
            {/* Top Bar with Add Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#17120e] p-5 rounded-2xl border border-[#d4af37]/25 shadow-lg">
              <div>
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 text-black">
                    <Flame className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <h2 className="text-xl font-bold font-serif-luxury text-[#fbf8f3]">
                    عروض البرومو والتخفيضات الفلاش 🔥
                  </h2>
                </div>
                <p className="text-xs text-[#c5a880] mt-1">
                  عروض محدودة بالوقت كطلع فالواجهة ديال الأبليكاسيون مع كونتور تنازلي وكود الخصم
                </p>
              </div>

              <button
                onClick={() => {
                  setPromoToEdit(null);
                  setIsPromoModalOpen(true);
                }}
                className="px-5 py-3 rounded-full bg-gold-metallic text-black font-bold text-xs flex items-center justify-center gap-2 shadow-lg hover:opacity-95 transition-all cursor-pointer active:scale-95"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>➕ زيد برومو جديد</span>
              </button>
            </div>

            {/* Promos List */}
            {promos.length === 0 ? (
              <div className="bg-[#17120e] p-12 rounded-3xl border border-[#d4af37]/20 text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-[#d4af37]/10 border border-[#d4af37]/30 flex items-center justify-center mx-auto text-[#d4af37]">
                  <Flame className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-base text-[#fbf8f3] font-serif-luxury">
                  ما كاين حتى شي عرض برومو دابا
                </h3>
                <p className="text-xs text-[#e8e0d5]/60 max-w-sm mx-auto">
                  درتي تخفيض على الصاكات بمناسبة العيد ولا الويكاند؟ ضيف برومو وغادي يطلع أوتوماتيكياً فالتطبيق.
                </p>
                <button
                  onClick={() => {
                    setPromoToEdit(null);
                    setIsPromoModalOpen(true);
                  }}
                  className="mt-2 px-6 py-2.5 rounded-full bg-gold-metallic text-black font-bold text-xs inline-flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>إنشاء أول برومو فلاش</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {promos.map((promo) => {
                  const isExpired = new Date(promo.endsAt).getTime() < Date.now();
                  return (
                    <div
                      key={promo.id}
                      className={`bg-[#17120e] p-5 rounded-2xl border transition-all space-y-4 shadow-lg ${
                        promo.isActive && !isExpired
                          ? "border-[#d4af37]/40 shadow-[0_0_20px_rgba(212,175,55,0.05)]"
                          : "border-white/10 opacity-70"
                      }`}
                    >
                      {/* Card Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                              !promo.isActive
                                ? "bg-zinc-800 text-zinc-400 border border-zinc-700"
                                : isExpired
                                ? "bg-rose-950/60 text-rose-300 border border-rose-500/40"
                                : "bg-emerald-950/60 text-emerald-300 border border-emerald-500/40"
                            }`}
                          >
                            {!promo.isActive
                              ? "⏸️ متوقف مؤقتاً"
                              : isExpired
                              ? "⌛ انتهت مدة العرض"
                              : "🔥 نشط دابا فالتطبيق"}
                          </span>

                          {promo.code && (
                            <span className="bg-[#d4af37]/20 border border-[#d4af37]/40 text-[#d4af37] font-mono font-bold text-xs px-2.5 py-0.5 rounded-lg">
                              كود: {promo.code}
                            </span>
                          )}
                        </div>

                        {/* Discount Badge */}
                        <div className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black text-sm font-serif-luxury shadow">
                          {promo.discountType === "PERCENT"
                            ? `-${promo.discount}%`
                            : `-${promo.discount} DH`}
                        </div>
                      </div>

                      {/* Title */}
                      <div>
                        <h3 className="font-bold text-base text-[#fbf8f3] font-serif-luxury">
                          {promo.titleAr || promo.title}
                        </h3>
                        {promo.titleAr && promo.title && (
                          <p className="text-xs text-[#e8e0d5]/60 font-sans mt-0.5" dir="ltr">
                            {promo.title}
                          </p>
                        )}
                      </div>

                      {/* End Date */}
                      <div className="p-3 rounded-xl bg-black/40 border border-[#d4af37]/15 flex items-center justify-between text-xs">
                        <span className="text-[#e8e0d5]/60 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#d4af37]" />
                          <span>ينتهي في :</span>
                        </span>
                        <span className="font-bold text-[#fbf8f3] font-mono">
                          {formatDateAr(promo.endsAt)}
                        </span>
                      </div>

                      {/* Card Actions */}
                      <div className="flex items-center justify-between pt-2 border-t border-white/5">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleTogglePromoActive(promo)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              promo.isActive
                                ? "bg-amber-950/40 border border-amber-500/40 text-amber-300 hover:bg-amber-900/40"
                                : "bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/40"
                            }`}
                          >
                            {promo.isActive ? "توقيف مؤقت ⏸️" : "تفعيل 🔥"}
                          </button>

                          <button
                            onClick={() => {
                              setPromoToEdit(promo);
                              setIsPromoModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#d4af37] border border-white/10 transition-all cursor-pointer"
                            title="تعديل"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>

                        <button
                          onClick={() => handleDeletePromo(promo.id)}
                          className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-500/30 transition-all cursor-pointer"
                          title="مسح"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: STOCK ALERTS (تنبيهات رجوع السلعة) */}
        {activeTab === "alerts" && (
          <div className="space-y-6" dir="rtl">
            {/* Header */}
            <div className="bg-[#17120e] p-5 rounded-2xl border border-[#d4af37]/25 shadow-lg">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-[#d4af37]/20 border border-[#d4af37]/40 text-[#d4af37]">
                  <Bell className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h2 className="text-xl font-bold font-serif-luxury text-[#fbf8f3] flex items-center gap-2">
                    <span>تنبيهات رجوع السلعة للمخزون</span>
                    {stockAlerts.filter((a) => !a.notified).length > 0 && (
                      <span className="text-xs bg-amber-400 text-black font-black px-2.5 py-0.5 rounded-full">
                        {stockAlerts.filter((a) => !a.notified).length} كليانة كتسنى
                      </span>
                    )}
                  </h2>
                  <p className="text-xs text-[#c5a880] mt-0.5">
                    الكليانات اللي ضغطو على زر &quot;خبّرني منين يرجع&quot; فالتطبيق على السلعة اللي كانت مسالية
                  </p>
                </div>
              </div>
            </div>

            {/* Alerts List */}
            {stockAlerts.length === 0 ? (
              <div className="bg-[#17120e] p-12 rounded-3xl border border-[#d4af37]/20 text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-[#d4af37]/10 border border-[#d4af37]/30 flex items-center justify-center mx-auto text-[#d4af37]">
                  <Bell className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-base text-[#fbf8f3] font-serif-luxury">
                  ما كاين حتى شي تنبيه معلق دابا
                </h3>
                <p className="text-xs text-[#e8e0d5]/60 max-w-sm mx-auto">
                  ملي كتسالي شي سلعة، الكليانات يقدرو يطلبو إشعار منين ترجع متوفرة فالمحل وغادي يبانو ليك هنا بنقرة وحدة تواصل معاهم عبر الواتساب.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {stockAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`bg-[#17120e] p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md ${
                      !alert.notified
                        ? "border-[#d4af37]/40 bg-[#17120e]"
                        : "border-white/10 opacity-70 bg-black/20"
                    }`}
                  >
                    {/* Product & Customer Info */}
                    <div className="flex items-center gap-3.5">
                      <div className="w-14 h-14 rounded-xl overflow-hidden relative bg-black border border-[#d4af37]/30 shrink-0">
                        <Image
                          src={getProductImage(alert.product?.images)}
                          alt={alert.product?.name || "السلعة"}
                          fill
                          className="object-cover"
                        />
                      </div>

                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-bold text-sm text-[#fbf8f3] font-serif-luxury">
                            {alert.product?.nameAr || alert.product?.name || "سلعة بوتيك بيدان"}
                          </h4>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                              alert.product?.inStock
                                ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/40"
                                : "bg-zinc-800 text-zinc-400"
                            }`}
                          >
                            {alert.product?.inStock ? "متوفر دابا فالمحل ✅" : "مازال مسالي ❌"}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-[#c5a880]">
                          <span className="font-mono font-bold text-white" dir="ltr">
                            📞 {alert.customerPhone}
                          </span>
                          <span>•</span>
                          <span className="text-[11px] text-[#e8e0d5]/60">
                            طلب التنبيه: {formatDateAr(alert.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 sm:self-center">
                      <a
                        href={getStockAlertWhatsAppUrl(alert)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          if (!alert.notified) handleNotifyStockAlert(alert);
                        }}
                        className="flex-1 sm:flex-none py-2 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition-all active:scale-95"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>واتساب الكليانة 💬</span>
                      </a>

                      {!alert.notified ? (
                        <button
                          onClick={() => handleNotifyStockAlert(alert)}
                          className="py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/20 text-[#d4af37] text-xs font-bold transition-all cursor-pointer"
                        >
                          تسجيل تم التبليغ ✅
                        </button>
                      ) : (
                        <span className="text-[11px] text-emerald-400 font-bold px-2 py-1 bg-emerald-950/30 rounded-lg border border-emerald-500/20">
                          تم التبليغ بنجاح ✓
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Floating Action Button (FAB) on iPhone for quick Product Add */}
      <button
        onClick={() => {
          setProductToEdit(null);
          setIsProductModalOpen(true);
        }}
        className="sm:hidden fixed bottom-20 right-4 z-40 w-14 h-14 rounded-full bg-gold-metallic text-[#0d0a08] shadow-[0_0_25px_rgba(212,175,55,0.4)] flex items-center justify-center border-2 border-white/40 active:scale-90 transition-all cursor-pointer"
        title="إضافة سلعة جديدة"
      >
        <Plus className="w-7 h-7 stroke-[2.5]" />
      </button>

      {/* Fixed iPhone Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#120e0b]/95 backdrop-blur-xl border-t border-[#d4af37]/25 px-1 sm:px-4 py-1.5 sm:py-2 flex items-center justify-around shadow-2xl">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`flex-1 flex flex-col items-center gap-0.5 sm:gap-1 py-1.5 px-1 sm:px-4 rounded-xl transition-all cursor-pointer min-w-0 ${
            activeTab === "dashboard" ? "text-[#d4af37]" : "text-[#e8e0d5]/50"
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px] font-bold tracking-tight sm:tracking-wider truncate">نظرة عامة</span>
        </button>

        <button
          onClick={() => setActiveTab("products")}
          className={`flex-1 flex flex-col items-center gap-0.5 sm:gap-1 py-1.5 px-1 sm:px-4 rounded-xl transition-all cursor-pointer min-w-0 ${
            activeTab === "products" ? "text-[#d4af37]" : "text-[#e8e0d5]/50"
          }`}
        >
          <ShoppingBag className="w-5 h-5" />
          <span className="text-[10px] font-bold tracking-tight sm:tracking-wider truncate">السلعة</span>
        </button>

        <button
          onClick={() => setActiveTab("orders")}
          className={`flex-1 flex flex-col items-center gap-0.5 sm:gap-1 py-1.5 px-1 sm:px-3 rounded-xl transition-all relative cursor-pointer min-w-0 ${
            activeTab === "orders" ? "text-[#d4af37]" : "text-[#e8e0d5]/50"
          }`}
        >
          {orderSummary.PENDING > 0 && (
            <span className="absolute top-0.5 end-2 sm:end-3 bg-amber-400 text-black text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-black">
              {orderSummary.PENDING}
            </span>
          )}
          <ClipboardList className="w-5 h-5" />
          <span className="text-[10px] font-bold tracking-tight sm:tracking-wider truncate">الطلبيات</span>
        </button>

        <button
          onClick={() => setActiveTab("promos")}
          className={`flex-1 flex flex-col items-center gap-0.5 sm:gap-1 py-1.5 px-1 sm:px-3 rounded-xl transition-all cursor-pointer min-w-0 ${
            activeTab === "promos" ? "text-[#d4af37]" : "text-[#e8e0d5]/50"
          }`}
        >
          <Flame className="w-5 h-5" />
          <span className="text-[10px] font-bold tracking-tight sm:tracking-wider truncate">عروض 🔥</span>
        </button>

        <button
          onClick={() => setActiveTab("alerts")}
          className={`flex-1 flex flex-col items-center gap-0.5 sm:gap-1 py-1.5 px-1 sm:px-3 rounded-xl transition-all relative cursor-pointer min-w-0 ${
            activeTab === "alerts" ? "text-[#d4af37]" : "text-[#e8e0d5]/50"
          }`}
        >
          {stockAlerts.filter((a) => !a.notified).length > 0 && (
            <span className="absolute top-0.5 end-2 sm:end-3 bg-amber-400 text-black text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-black">
              {stockAlerts.filter((a) => !a.notified).length}
            </span>
          )}
          <Bell className="w-5 h-5" />
          <span className="text-[10px] font-bold tracking-tight sm:tracking-wider truncate">تنبيهات 🔔</span>
        </button>
      </nav>

      {/* Toast Notification */}
      {adminToast && (
        <div className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] px-4 sm:px-5 py-3 rounded-2xl bg-emerald-700 text-white font-bold text-xs shadow-2xl flex items-center gap-2 border border-emerald-400 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <Check className="w-4 h-4 text-white shrink-0" />
          <span className="truncate sm:whitespace-normal">{adminToast}</span>
        </div>
      )}

      {/* Modal: تفاصيل الطلبية الشاملة (Order Details Modal) */}
      {selectedOrderDetails && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
          dir="rtl"
        >
          <div className="bg-[#17120e] border border-[#d4af37]/40 w-full sm:max-w-xl max-h-[92dvh] overflow-y-auto rounded-t-[28px] sm:rounded-[32px] shadow-[0_0_50px_rgba(0,0,0,0.9)] p-4 pb-8 sm:p-6 space-y-5 text-[#f6f3ee]">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#d4af37]/20">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-gold-metallic text-black">
                  <Eye className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="font-bold text-lg font-serif-luxury text-[#fbf8f3] flex items-center gap-2">
                    <span>تفاصيل الطلبية</span>
                    <span className="font-mono text-xs px-2.5 py-0.5 rounded-lg bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40">
                      #CMD-{selectedOrderDetails.id}
                    </span>
                  </h3>
                  <p className="text-[11px] text-[#e8e0d5]/60 flex items-center gap-1.5 mt-0.5">
                    <Clock className="w-3 h-3 text-[#d4af37]" />
                    <span>تاريخ الطلب : {formatDateAr(selectedOrderDetails.createdAt)}</span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedOrderDetails(null)}
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white flex items-center justify-center transition-all cursor-pointer"
                title="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Current Status Banner */}
            <div
              className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                selectedOrderDetails.status === "PENDING"
                  ? "bg-amber-950/60 border-amber-500/40 text-amber-300"
                  : selectedOrderDetails.status === "CONFIRMED"
                  ? "bg-blue-950/60 border-blue-500/40 text-blue-300"
                  : selectedOrderDetails.status === "SHIPPED"
                  ? "bg-purple-950/60 border-purple-500/40 text-purple-300"
                  : selectedOrderDetails.status === "DELIVERED"
                  ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-300"
                  : "bg-rose-950/60 border-rose-500/40 text-rose-300"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold">
                {selectedOrderDetails.status === "PENDING" && <Clock className="w-4 h-4 text-amber-400" />}
                {selectedOrderDetails.status === "CONFIRMED" && <CheckCircle2 className="w-4 h-4 text-blue-400" />}
                {selectedOrderDetails.status === "SHIPPED" && <Truck className="w-4 h-4 text-purple-400" />}
                {selectedOrderDetails.status === "DELIVERED" && <PackageCheck className="w-4 h-4 text-emerald-400" />}
                {selectedOrderDetails.status === "CANCELLED" && <XCircle className="w-4 h-4 text-rose-400" />}
                <span>
                  الحالة الحالية :{" "}
                  {selectedOrderDetails.status === "PENDING"
                    ? "خاصها التأكيد مع الكليانة 🟡"
                    : selectedOrderDetails.status === "CONFIRMED"
                    ? "مأكدة وواجدة للتوصيل 🔵"
                    : selectedOrderDetails.status === "SHIPPED"
                    ? "عند الليفرور في الطريق 🟣"
                    : selectedOrderDetails.status === "DELIVERED"
                    ? "تم التوصيل واستلام الفلوس كاش 🟢"
                    : "طلبية ملغية 🔴"}
                </span>
              </div>
            </div>

            {/* Customer Details Box */}
            <div className="bg-black/40 rounded-2xl p-4 border border-[#d4af37]/20 space-y-3">
              <div className="text-xs font-bold text-[#d4af37] flex items-center gap-1.5 pb-2 border-b border-[#d4af37]/15">
                <User className="w-4 h-4" />
                <span>معلومات الكليانة والتوصيل</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[#e8e0d5]/60 block mb-0.5">اسم الكليانة :</span>
                  <span className="font-bold text-sm text-[#fbf8f3] font-serif-luxury">
                    {selectedOrderDetails.customerName}
                  </span>
                </div>

                <div>
                  <span className="text-[#e8e0d5]/60 block mb-0.5">نمرة الهاتف :</span>
                  <a
                    href={`tel:${selectedOrderDetails.customerPhone}`}
                    className="font-bold text-[#d4af37] text-sm hover:underline flex items-center gap-1.5"
                    dir="ltr"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{selectedOrderDetails.customerPhone}</span>
                  </a>
                </div>
              </div>

              <div className="pt-2 border-t border-white/5 text-xs">
                <span className="text-[#e8e0d5]/60 block mb-1">المدينة / العنوان / الملاحظات :</span>
                <div className="bg-[#120e0b] p-3 rounded-xl border border-[#d4af37]/15 text-[#e8e0d5] flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" />
                  <span className="font-medium leading-relaxed">
                    {selectedOrderDetails.notes || "توصيل عبر المغرب (الدفع عند الاستلام)"}
                  </span>
                </div>
              </div>
            </div>

            {/* Product & Price Details Box */}
            <div className="bg-black/40 rounded-2xl p-4 border border-[#d4af37]/20 space-y-3">
              <div className="text-xs font-bold text-[#d4af37] flex items-center gap-1.5 pb-2 border-b border-[#d4af37]/15">
                <ShoppingBag className="w-4 h-4" />
                <span>تفاصيل السلعة والمبلغ الواجب أداؤه</span>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl overflow-hidden relative bg-black border border-[#d4af37]/35 shrink-0 shadow-md">
                  <Image
                    src={getProductImage(selectedOrderDetails.product?.images)}
                    alt={selectedOrderDetails.product?.name || "السلعة"}
                    fill
                    className="object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="text-[11px] text-[#e8e0d5]/60 font-medium">
                    الصنف : {selectedOrderDetails.product?.category || "صاك / حذاء"}
                  </div>
                  <h4 className="font-bold text-sm text-[#fbf8f3] font-serif-luxury truncate">
                    {selectedOrderDetails.product?.nameAr || selectedOrderDetails.product?.name || "سلعة بوتيك بيدان"}
                  </h4>
                  {selectedOrderDetails.product?.nameAr && selectedOrderDetails.product?.name && (
                    <div className="text-[11px] text-[#e8e0d5]/70 truncate font-mono">
                      {selectedOrderDetails.product?.name}
                    </div>
                  )}
                  <div className="text-xs text-[#e8e0d5]/80 flex items-center gap-3 pt-1">
                    <span>الثمن الفردي: <strong className="text-white">{selectedOrderDetails.product?.price || 0} درهم</strong></span>
                    <span>الكمية: <strong className="text-white">{selectedOrderDetails.quantity}</strong></span>
                  </div>
                </div>
              </div>

              {/* Total Calculation */}
              <div className="pt-3 border-t border-[#d4af37]/20 flex items-center justify-between bg-gold-metallic/10 p-3 rounded-xl border border-[#d4af37]/30">
                <span className="text-xs font-bold text-[#fbf8f3]">المجموع للأداء كاش عند الاستلام :</span>
                <span className="text-xl font-bold font-sans tabular-nums text-[#f5d67b]">
                  {(selectedOrderDetails.product?.price || 0) * (selectedOrderDetails.quantity || 1)} درهم
                </span>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-[#e8e0d5]/70">تواصل مباشر وإرسال الورقة :</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <a
                  href={getCustomerWhatsAppUrl(selectedOrderDetails)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>واتساب الكليانة</span>
                </a>

                <a
                  href={`tel:${selectedOrderDetails.customerPhone}`}
                  className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <Phone className="w-4 h-4 text-[#d4af37]" />
                  <span>اتصال هاتفي</span>
                </a>

                <button
                  onClick={() => handleCopyCourierSlip(selectedOrderDetails)}
                  className="py-3 px-4 rounded-xl bg-[#d4af37]/20 hover:bg-[#d4af37]/30 text-[#d4af37] border border-[#d4af37]/50 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                >
                  <FileText className="w-4 h-4" />
                  <span>نسخ ورقة الليفرور</span>
                </button>
              </div>
            </div>

            {/* Status Change Buttons */}
            <div className="space-y-2.5 pt-3 border-t border-[#d4af37]/20">
              <div className="text-xs font-bold text-[#e8e0d5]/70">تغيير حالة الطلبية دابا :</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={() => handleUpdateOrderStatus(selectedOrderDetails.id, "CONFIRMED")}
                  disabled={selectedOrderDetails.status === "CONFIRMED"}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    selectedOrderDetails.status === "CONFIRMED"
                      ? "bg-blue-600 text-white font-black ring-2 ring-blue-300"
                      : "bg-blue-950/60 border border-blue-500/40 text-blue-300 hover:bg-blue-900/60 active:scale-95"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>تأكيد 👍</span>
                </button>

                <button
                  onClick={() => handleUpdateOrderStatus(selectedOrderDetails.id, "SHIPPED")}
                  disabled={selectedOrderDetails.status === "SHIPPED"}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    selectedOrderDetails.status === "SHIPPED"
                      ? "bg-purple-600 text-white font-black ring-2 ring-purple-300"
                      : "bg-purple-950/60 border border-purple-500/40 text-purple-300 hover:bg-purple-900/60 active:scale-95"
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>مع الليفرور 🛵</span>
                </button>

                <button
                  onClick={() => handleUpdateOrderStatus(selectedOrderDetails.id, "DELIVERED")}
                  disabled={selectedOrderDetails.status === "DELIVERED"}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    selectedOrderDetails.status === "DELIVERED"
                      ? "bg-emerald-600 text-white font-black ring-2 ring-emerald-300"
                      : "bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60 active:scale-95"
                  }`}
                >
                  <PackageCheck className="w-3.5 h-3.5" />
                  <span>وصلات وتخلصات ✅</span>
                </button>

                <button
                  onClick={() =>
                    handleUpdateOrderStatus(
                      selectedOrderDetails.id,
                      selectedOrderDetails.status === "CANCELLED" ? "PENDING" : "CANCELLED"
                    )
                  }
                  className="py-2.5 px-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-300 hover:bg-rose-900/60 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>{selectedOrderDetails.status === "CANCELLED" ? "إرجاع ↺" : "إلغاء ❌"}</span>
                </button>
              </div>
            </div>

            {/* Tracking Steps Timeline (مسار وتتبع الطلبية) */}
            <div className="space-y-3 pt-3 border-t border-[#d4af37]/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-[#d4af37]">
                  <History className="w-4 h-4" />
                  <span>تتبع ومسار الطلبية خطوة بخطوة (كيبان فالتطبيق) :</span>
                </div>
                <span className="text-[10px] text-[#c5a880] bg-[#d4af37]/15 px-2 py-0.5 rounded-full font-mono font-bold">
                  {(selectedOrderDetails.trackingSteps || []).length} خطوات
                </span>
              </div>

              {/* Timeline Items */}
              <div className="bg-black/30 rounded-2xl p-3.5 border border-[#d4af37]/15 space-y-2.5 max-h-48 overflow-y-auto">
                {(!selectedOrderDetails.trackingSteps || selectedOrderDetails.trackingSteps.length === 0) ? (
                  <div className="text-center py-4 text-xs text-[#e8e0d5]/50">
                    ما كاين حتى شي خطوة مسجلة لهاد الطلبية.
                  </div>
                ) : (
                  selectedOrderDetails.trackingSteps.map((step, idx) => (
                    <div
                      key={step.id || idx}
                      className="flex items-start gap-3 text-xs p-2 rounded-xl bg-white/5 border border-white/5"
                    >
                      <div className="w-2.5 h-2.5 rounded-full bg-[#d4af37] mt-1.5 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between text-[11px] mb-0.5">
                          <span className="font-bold text-[#fbf8f3]">
                            {step.status === "PENDING"
                              ? "تسجيل الطلب 📋"
                              : step.status === "CONFIRMED"
                              ? "تأكيد الطلبية 👍"
                              : step.status === "SHIPPED"
                              ? "إرسال مع الليفرور 🛵"
                              : step.status === "DELIVERED"
                              ? "تم الاستلام والتسليم ✅"
                              : step.status === "CANCELLED"
                              ? "إلغاء الطلبية ❌"
                              : "تحديث المسار 📍"}
                          </span>
                          <span className="text-[10px] text-[#c5a880] font-mono">
                            {formatDateAr(step.createdAt)}
                          </span>
                        </div>
                        {step.message && (
                          <p className="text-[11px] text-[#e8e0d5]/80 font-medium">
                            {step.message}
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add Custom Step Form */}
              <div className="bg-[#120e0b] p-3 rounded-2xl border border-[#d4af37]/20 space-y-2">
                <span className="text-[11px] font-bold text-[#fbf8f3] block">
                  ➕ إضافة تحديث جديد لمسار التتبع :
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={newStepStatus}
                    onChange={(e) => setNewStepStatus(e.target.value)}
                    className="bg-black/50 border border-[#d4af37]/30 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#d4af37]"
                  >
                    <option value="CONFIRMED">تأكيد الطلبية 🛍️</option>
                    <option value="SHIPPED">تسليم لمصلحة التوصيل 🚚</option>
                    <option value="IN_TRANSIT">في الطريق للكليانة 📦</option>
                    <option value="DELIVERED">تم التوصيل بنجاح ✅</option>
                    <option value="UPDATE">ملاحظة / تحديث 📍</option>
                  </select>

                  <input
                    type="text"
                    value={newStepMessage}
                    onChange={(e) => setNewStepMessage(e.target.value)}
                    placeholder="مثال: تم تسليم الطرد لشركة التوصيل - N° 12345"
                    className="sm:col-span-2 bg-black/50 border border-[#d4af37]/30 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => handleAddTrackingStep(selectedOrderDetails.id)}
                    disabled={isAddingStep || !newStepMessage.trim()}
                    className="px-4 py-2 rounded-xl bg-gold-metallic text-black font-bold text-xs flex items-center gap-1.5 shadow-md hover:opacity-95 transition-all cursor-pointer disabled:opacity-40"
                  >
                    {isAddingStep ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>جاري الحفظ...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>تسجيل خطوة التتبع</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Delete button */}
            <div className="pt-2 flex justify-between items-center border-t border-white/5">
              <button
                onClick={() => {
                  handleDeleteOrder(selectedOrderDetails.id);
                }}
                className="text-xs text-rose-400/70 hover:text-rose-400 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>مسح هاد الطلبية من السيستيم</span>
              </button>

              <button
                onClick={() => setSelectedOrderDetails(null)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-[#e8e0d5] cursor-pointer"
              >
                إغلاق النافذة
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <ProductFormModal
        isOpen={isProductModalOpen}
        onClose={() => {
          setIsProductModalOpen(false);
          setProductToEdit(null);
        }}
        productToEdit={productToEdit}
        onSaved={loadData}
      />

      <PromoFormModal
        isOpen={isPromoModalOpen}
        onClose={() => {
          setIsPromoModalOpen(false);
          setPromoToEdit(null);
        }}
        promoToEdit={promoToEdit}
        onSaved={loadData}
      />

      <DeleteConfirmModal
        isOpen={Boolean(productToDelete)}
        productName={productToDelete?.name || ""}
        onClose={() => setProductToDelete(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeletingProduct}
      />

      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        onSuccess={() => {
          setAdminToast("تم تغيير كلمة السر بنجاح 🔒");
          setTimeout(() => setAdminToast(null), 3500);
        }}
      />
    </div>
  );
}
