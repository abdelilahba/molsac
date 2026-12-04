"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import {
  X,
  Camera,
  Loader2,
  Sparkles,
  AlertCircle,
  Zap,
  CheckCircle2,
  Plus,
  Star,
  Images,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Link2,
  Copy,
  Check,
  Share2,
  ExternalLink,
} from "lucide-react";
import { Product, ProductCategory } from "@/types";
import { parseProductImages, getProductImage } from "@/lib/images";
import {
  getProductDirectUrl,
  copyTextToClipboard,
  buildInstagramCaption,
} from "@/lib/share";

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: Product | null;
  onSaved: () => void;
}

const QUICK_PRESETS: Record<ProductCategory, Array<{ fr: string; ar: string }>> = {
  SAC: [
    { fr: "Sac à Main Cuir Chic", ar: "حقيبة يد جلدية فاخرة" },
    { fr: "Cabas Élégance", ar: "حقيبة كاباس عصرية" },
    { fr: "Sac Bandoulière Luxe", ar: "حقيبة كتف راقية" },
    { fr: "Pochette de Soirée", ar: "حقيبة سهرات ومناسبات" },
    { fr: "Mini Sac Tendance", ar: "حقيبة يد صغيرة أنيقة" },
    { fr: "Sac Matelassé Chaîne Or", ar: "حقيبة مبطنة بسلسلة ذهبية" },
  ],
  CHAUSSURE: [
    { fr: "Escarpins Soirée Stiletto", ar: "حذاء كعب عالي سهرة" },
    { fr: "Sandales à Talons Bloc", ar: "صندل صيفي أنيق بكعب" },
    { fr: "Sneakers Mode Chic", ar: "حذاء سنيكرز عصري" },
    { fr: "Mules Cuir Élégantes", ar: "حذاء مفتوح راقي" },
    { fr: "Souliers Vernis Noirs", ar: "حذاء رسمي أسود لامع" },
  ],
  CHALE: [
    { fr: "Châle Soie de Médine", ar: "شال حرير المدينة الأصلي" },
    { fr: "Châle Pashmina Hiver", ar: "شال باشمينا كشمير دافئ" },
    { fr: "Châle Cachemire Luxe", ar: "شال كشمير راقي ناعم" },
    { fr: "Châle Plissé Soirée", ar: "شال بليسي للمناسبات" },
    { fr: "Châle Coton Froissé", ar: "شال قطني يومي مريح" },
  ],
  FOULARD: [
    { fr: "Sebniya Fassie Traditionnelle", ar: "سبنية فاسية أصيلة حرير" },
    { fr: "Foulard Satiné Imprimé", ar: "فولار ساتان حريري راقي" },
    { fr: "Foulard Carré Soie", ar: "وشاح مربع حرير فاخر" },
    { fr: "Foulard Mousseline Léger", ar: "وشاح موسلين خفيف وأنيق" },
  ],
  ACCESSOIRE: [
    { fr: "Parure Collier & Boucles", ar: "طقم عقد وأقراط راقي" },
    { fr: "Portefeuille Cuir", ar: "محفظة جلدية فاخرة" },
    { fr: "Ceinture Cuir Boucle Or", ar: "حزام جلدي بإبزيم ذهبي" },
    { fr: "Bracelet Gourmette Or", ar: "سوار ذهبي راقي" },
  ],
};

const QUICK_PRICES = ["60", "90", "120", "150", "180", "220", "250", "280", "320", "380", "450"];

const ANGLE_HINTS_AR = [
  "الواجهة ⭐",
  "من الجنب",
  "من الخلف / الداخل",
  "التفاصيل / السلسلة",
  "زاوية إضافية",
];

const MAX_PRODUCT_PHOTOS = 30;

async function optimizeImageForUpload(file: File): Promise<File> {
  if (typeof window === "undefined" || file.size <= 350 * 1024) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new window.Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      try {
        const maxDim = 1400;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob || blob.size >= file.size) {
              resolve(file);
              return;
            }
            const cleanName = file.name.replace(/\.[^.]+$/, "") + ".jpg";
            resolve(new File([blob], cleanName, { type: "image/jpeg" }));
          },
          "image/jpeg",
          0.85
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export default function ProductFormModal({
  isOpen,
  onClose,
  productToEdit,
  onSaved,
}: ProductFormModalProps) {
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Form Mode: "express" for lightning 5-sec add, "detailed" for full edit
  const [formMode, setFormMode] = useState<"express" | "detailed">("express");

  const [name, setName] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [category, setCategory] = useState<ProductCategory>("SAC");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [descriptionAr, setDescriptionAr] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [inStock, setInStock] = useState(true);
  const [featured, setFeatured] = useState(false);

  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ current: number; total: number } | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successToast, setSuccessToast] = useState("");
  const [publishedProduct, setPublishedProduct] = useState<Product | null>(null);
  const [lastSavedProduct, setLastSavedProduct] = useState<Product | null>(null);
  const [linkCopied, setLinkCopied] = useState<"url" | "caption" | null>(null);

  const isEditing = Boolean(productToEdit);
  const isUploading = uploadProgress !== null;

  const resetFormFields = () => {
    setName("");
    setNameAr("");
    setCategory("SAC");
    setPrice("");
    setDescription("");
    setDescriptionAr("");
    setImages([]);
    setInStock(true);
    setFeatured(false);
    setFormMode("express");
    if (galleryInputRef.current) galleryInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  useEffect(() => {
    if (productToEdit) {
      setName(productToEdit.name || "");
      setNameAr(productToEdit.nameAr || "");
      setCategory((productToEdit.category as ProductCategory) || "SAC");
      setPrice(String(productToEdit.price || ""));
      setDescription(productToEdit.description || "");
      setDescriptionAr(productToEdit.descriptionAr || "");
      setImages(parseProductImages(productToEdit.images));
      setInStock(productToEdit.inStock ?? true);
      setFeatured(productToEdit.featured ?? false);
      setFormMode("detailed");
    } else {
      resetFormFields();
    }
    setErrorMsg("");
    setSuccessToast("");
    setPublishedProduct(null);
    setLastSavedProduct(null);
    setLinkCopied(null);
    setShowUrlInput(false);
    setCustomUrlInput("");
  }, [productToEdit, isOpen]);

  const handleCopyProductUrl = async (target: Product, withCaption: boolean = false) => {
    const directUrl = getProductDirectUrl(target.id);
    const payload = withCaption ? buildInstagramCaption(target, directUrl) : directUrl;
    const ok = await copyTextToClipboard(payload);
    if (ok) {
      setLinkCopied(withCaption ? "caption" : "url");
      setTimeout(() => setLinkCopied(null), 2500);
    }
  };

  const handleShareDirectLink = async (target: Product) => {
    const directUrl = getProductDirectUrl(target.id);
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${target.nameAr || target.name} • Boutique Bidan`,
          text: `${target.nameAr || target.name} (${target.price} DH)`,
          url: directUrl,
        });
        return;
      } catch {
        // User cancelled native share sheet
      }
    }
    await handleCopyProductUrl(target, false);
  };

  if (!isOpen) return null;

  // Upload one or multiple image files and append them to the gallery
  const processFilesUpload = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) return;

    const remainingSlots = MAX_PRODUCT_PHOTOS - images.length;
    if (remainingSlots <= 0) {
      setErrorMsg(`وصلتي للحد الأقصى (${MAX_PRODUCT_PHOTOS} تصويرة لكل منتج).`);
      return;
    }

    const batch = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      setErrorMsg(`تم اختيار ${remainingSlots} تصاور فقط باش ما نفوتوش ${MAX_PRODUCT_PHOTOS} تصويرة.`);
    } else {
      setErrorMsg("");
    }
    setSuccessToast("");

    try {
      let completedCount = 0;
      const chunkSize = 3;
      setUploadProgress({ current: 0, total: batch.length });

      for (let start = 0; start < batch.length; start += chunkSize) {
        const chunk = batch.slice(start, start + chunkSize);
        const chunkUrls = await Promise.all(
          chunk.map(async (rawFile) => {
            const optimizedFile = await optimizeImageForUpload(rawFile);
            const formData = new FormData();
            formData.append("file", optimizedFile);

            const res = await fetch("/api/upload", {
              method: "POST",
              body: formData,
            });

            const data = await res.json();
            if (!res.ok || !data.success || !data.url) {
              throw new Error(data.error || "خطأ أثناء رفع الصورة");
            }
            completedCount += 1;
            setUploadProgress({ current: completedCount, total: batch.length });
            return data.url as string;
          })
        );

        setImages((prev) => [...prev, ...chunkUrls]);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "ما قدرناش نرفعو شي تصويرة، عاود جرب.");
    } finally {
      setUploadProgress(null);
      if (galleryInputRef.current) galleryInputRef.current.value = "";
      if (cameraInputRef.current) cameraInputRef.current.value = "";
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFilesUpload(e.target.files);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFilesUpload(e.dataTransfer.files);
    }
  };

  const handleAddImageUrl = () => {
    const candidates = customUrlInput
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (candidates.length === 0) return;

    const validUrls = candidates.filter((u) => u.startsWith("http") || u.startsWith("/"));
    if (validUrls.length === 0) {
      setErrorMsg("عفاك دخل رابط صورة صحيح كيبدأ بـ https://");
      return;
    }

    const remaining = MAX_PRODUCT_PHOTOS - images.length;
    if (remaining <= 0) {
      setErrorMsg(`الحد الأقصى هو ${MAX_PRODUCT_PHOTOS} تصويرة.`);
      return;
    }

    const toAdd = validUrls.slice(0, remaining);
    setImages((prev) => [...prev, ...toAdd]);
    setCustomUrlInput("");
    setShowUrlInput(false);
    setErrorMsg("");
  };

  const handleSetMainPhoto = (index: number) => {
    if (index <= 0 || index >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [chosen] = copy.splice(index, 1);
      return [chosen, ...copy];
    });
  };

  const handleMovePhoto = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      return copy;
    });
  };

  const handleRemovePhoto = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleApplyPreset = (preset: { fr: string; ar: string }) => {
    setName(preset.fr);
    setNameAr(preset.ar);
  };

  const handleSaveProduct = async (keepOpenForNext: boolean = false) => {
    setErrorMsg("");
    setSuccessToast("");

    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setErrorMsg("عفاك دير ثمن صحيح بالدرهم (مثلاً: 280 درهم).");
      return;
    }

    if (images.length === 0 && !isEditing) {
      setErrorMsg("عفاك صور السلعة أو ختار على الأقل تصويرة وحدة ديالها.");
      return;
    }

    // Auto-generate name if empty in express mode
    const defaultNames: Record<ProductCategory, { fr: string; ar: string }> = {
      SAC: { fr: "Sac de Luxe Boutique Bidan", ar: "حقيبة فاخرة بوتيك بيدان" },
      CHAUSSURE: { fr: "Soulier Élégant Boutique Bidan", ar: "حذاء أنيق بوتيك بيدان" },
      CHALE: { fr: "Châle Raffiné Boutique Bidan", ar: "شال راقي بوتيك بيدان" },
      FOULARD: { fr: "Foulard Satiné Boutique Bidan", ar: "وشاح حريري بوتيك بيدان" },
      ACCESSOIRE: { fr: "Accessoire de Prestige", ar: "إكسسوار راقي بوتيك بيدان" },
    };

    const finalName = name.trim() || defaultNames[category]?.fr || "Article Boutique Bidan";
    const finalNameAr = nameAr.trim() || defaultNames[category]?.ar || "منتج بوتيك بيدان";

    setIsSubmitting(true);
    try {
      const payload = {
        name: finalName,
        nameAr: finalNameAr,
        category,
        price: parsedPrice,
        description: description.trim() || (category === "SAC" ? "صاك فاخر متوفر في المخزون للتوصيل لجميع مدن المغرب." : ""),
        descriptionAr: descriptionAr.trim() || (category === "SAC" ? "حقيبة راقية متوفرة للتوصيل لجميع المدن المغربية." : ""),
        images: images.length > 0 ? images : ["/images/logo-bidan.png"],
        inStock,
        featured,
      };

      const url = isEditing ? `/api/products/${productToEdit?.id}` : "/api/products";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "ما قدرناش نحفظو السلعة");
      }

      onSaved();

      const savedRecord: Product | null = data.data && data.data.id ? (data.data as Product) : null;

      if (keepOpenForNext) {
        setLastSavedProduct(savedRecord);
        setSuccessToast(`✅ تم نشر السلعة "${finalNameAr || finalName}" مع ${images.length} تصاور بنجاح !`);
        // Reset for next rapid entry
        setImages([]);
        setPrice("");
        setName("");
        setNameAr("");
        if (galleryInputRef.current) galleryInputRef.current.value = "";
        if (cameraInputRef.current) cameraInputRef.current.value = "";
      } else if (!isEditing && savedRecord) {
        setPublishedProduct(savedRecord);
      } else {
        onClose();
      }
    } catch (err: any) {
      setErrorMsg(err.message || "وقع خطأ أثناء حفظ السلعة");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md" dir="rtl">
      <div className="relative w-full max-w-2xl bg-[#17120e] border-t sm:border border-[#d4af37]/40 rounded-t-[24px] sm:rounded-[32px] shadow-[0_0_50px_rgba(212,175,55,0.25)] overflow-hidden text-[#f6f3ee] max-h-[95dvh] sm:max-h-[92dvh] flex flex-col">
        {/* Modal Header */}
        <div className="bg-[#120e0b] text-[#f6f3ee] px-3 sm:px-5 py-3 sm:py-4 flex items-center justify-between gap-2 border-b border-[#d4af37]/25 shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#d4af37] shrink-0" />
            <h3 className="font-bold text-xs sm:text-lg font-serif-luxury text-[#fbf8f3] tracking-wide truncate">
              {publishedProduct
                ? "تم نشر السلعة بنجاح ✓"
                : isEditing
                ? "تعديل السلعة والتصاور"
                : "إضافة سلعة جديدة"}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Mode Switcher Tabs */}
          {!isEditing && !publishedProduct && (
            <div className="flex items-center gap-0.5 sm:gap-1 bg-[#1c1510] p-0.5 sm:p-1 rounded-full border border-[#d4af37]/30 shrink-0">
              <button
                type="button"
                onClick={() => setFormMode("express")}
                className={`px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                  formMode === "express"
                    ? "bg-gold-metallic text-[#0d0a08] shadow-sm"
                    : "text-[#c5a880] hover:text-white"
                }`}
              >
                <Zap className="w-3 h-3 fill-current" />
                <span>سريع</span>
              </button>
              <button
                type="button"
                onClick={() => setFormMode("detailed")}
                className={`px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                  formMode === "detailed"
                    ? "bg-gold-metallic text-[#0d0a08] shadow-sm"
                    : "text-[#c5a880] hover:text-white"
                }`}
              >
                <span>مفصل</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-[#c5a880] hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            title="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
          </div>
        </div>

        {/* Modal Content Form OR Direct Instagram Link Success Panel */}
        {publishedProduct ? (
          <>
            <div className="p-4 sm:p-6 overflow-y-auto overflow-x-hidden flex-1 space-y-4 min-w-0">
              {/* Published Product Preview */}
              <div className="p-3.5 rounded-2xl bg-[#120e0b] border border-emerald-500/35 flex items-center gap-3">
                <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-black/50 border border-[#d4af37]/30 shrink-0">
                  <Image
                    src={getProductImage(publishedProduct.images)}
                    alt={publishedProduct.nameAr || publishedProduct.name}
                    fill
                    unoptimized={getProductImage(publishedProduct.images).startsWith("data:")}
                    className="object-contain p-1"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>منشورة فالموقع</span>
                    </span>
                    <span className="text-[10px] font-mono text-[#c5a880]/80">
                      #{publishedProduct.id}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-[#fbf8f3] truncate">
                    {publishedProduct.nameAr || publishedProduct.name}
                  </h4>
                  <p className="text-sm font-extrabold font-sans tabular-nums text-[#f5d67b] mt-0.5">
                    {publishedProduct.price} درهم
                  </p>
                </div>
              </div>

              {/* Instagram Direct Link Box */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#1f1628] via-[#15101a] to-[#120e0b] border border-purple-500/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-purple-200 flex items-center gap-1.5">
                    <Link2 className="w-4 h-4 text-purple-300 shrink-0" />
                    <span>رابط المنتج المباشر لـ Instagram (Story / Bio / Post)</span>
                  </span>
                </div>

                <p className="text-[11px] text-[#e8e0d5]/75 leading-relaxed">
                  نسخي هاد الرابط وحطيه فـ Instagram: الكليان ملي يكليكي عليه غايدخل نيشان لهذ السلعة باش يشريها 👇
                </p>

                <input
                  type="text"
                  readOnly
                  dir="ltr"
                  value={getProductDirectUrl(publishedProduct.id)}
                  onFocus={(e) => e.currentTarget.select()}
                  onClick={(e) => e.currentTarget.select()}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0a0705] border border-[#d4af37]/40 text-xs sm:text-sm font-mono font-bold text-[#f5d67b] focus:outline-none focus:border-[#d4af37]"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyProductUrl(publishedProduct, false)}
                    className={`w-full py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                      linkCopied === "url"
                        ? "bg-emerald-600 text-white shadow-md"
                        : "bg-gold-metallic text-[#0d0a08] shadow-md hover:opacity-95"
                    }`}
                  >
                    {linkCopied === "url" ? (
                      <>
                        <Check className="w-4 h-4 shrink-0" />
                        <span>تم نسخ الرابط ✓</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 shrink-0" />
                        <span>نسخ الرابط لإنستغرام</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyProductUrl(publishedProduct, true)}
                    className={`w-full py-3 px-4 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                      linkCopied === "caption"
                        ? "bg-emerald-600 text-white border-emerald-500"
                        : "bg-purple-950/60 hover:bg-purple-900/70 text-purple-100 border-purple-400/40"
                    }`}
                  >
                    {linkCopied === "caption" ? (
                      <>
                        <Check className="w-4 h-4 shrink-0" />
                        <span>تم نسخ الرابط + الوصف ✓</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-purple-300 shrink-0" />
                        <span>نسخ مع وصف جاهز لإنستغرام</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                  <a
                    href={`/p/${publishedProduct.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-[#fbf8f3] flex items-center justify-center gap-1.5 transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                    <span>معاينة صفحة السلعة فالموقع</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleShareDirectLink(publishedProduct)}
                    className="w-full py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-[#fbf8f3] flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                  >
                    <Share2 className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                    <span>مشاركة الرابط مباشرة</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Post-Publish Action Bar */}
            <div className="bg-[#120e0b] p-3 sm:p-4 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-[#d4af37]/25 flex flex-col sm:flex-row gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setPublishedProduct(null);
                  setLinkCopied(null);
                  setErrorMsg("");
                  setSuccessToast("");
                  resetFormFields();
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer active:scale-95"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>إضافة سلعة جديدة ⚡</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-[#fbf8f3] border border-white/15 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95"
              >
                <span>إغلاق</span>
              </button>
            </div>
          </>
        ) : (
        <>
        {/* Modal Content Form */}
        <div className="p-3 sm:p-6 overflow-y-auto overflow-x-hidden flex-1 space-y-3.5 sm:space-y-4 min-w-0">
          {/* Edit Mode Direct Instagram Link Strip */}
          {isEditing && productToEdit && (
            <div className="p-3 rounded-2xl bg-[#120e0b] border border-purple-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-bold text-purple-300 uppercase tracking-wider block">
                  🔗 رابط السلعة المباشر لإنستغرام
                </span>
                <span dir="ltr" className="text-xs font-mono text-[#f5d67b] truncate block mt-0.5">
                  {getProductDirectUrl(productToEdit.id)}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopyProductUrl(productToEdit, false)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
                    linkCopied === "url"
                      ? "bg-emerald-600 text-white"
                      : "bg-purple-950/60 hover:bg-purple-900/70 text-purple-100 border border-purple-400/40"
                  }`}
                >
                  {linkCopied === "url" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{linkCopied === "url" ? "تم النسخ ✓" : "نسخ الرابط"}</span>
                </button>
                <a
                  href={`/p/${productToEdit.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#d4af37] border border-[#d4af37]/30"
                  title="معاينة صفحة السلعة"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* Notification Messages */}
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-950/80 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successToast && (
            <div className="p-3.5 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-xs text-emerald-200 space-y-2 animate-fadeIn">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="font-semibold">{successToast}</span>
              </div>
              {lastSavedProduct && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-emerald-500/25">
                  <span dir="ltr" className="text-[11px] font-mono text-emerald-100 truncate">
                    {getProductDirectUrl(lastSavedProduct.id)}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyProductUrl(lastSavedProduct, false)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      {linkCopied === "url" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{linkCopied === "url" ? "تم ✓" : "نسخ رابط إنستغرام"}</span>
                    </button>
                    <a
                      href={`/p/${lastSavedProduct.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                      title="فتح الرابط"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Hidden Inputs: 1) Multi-select Gallery/Desktop, 2) Direct Mobile Camera */}
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileInputChange}
            className="hidden"
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileInputChange}
            className="hidden"
          />

          {/* STEP 1: MULTI-PHOTO & ANGLES UPLOAD GALLERY */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`bg-[#120e0b] p-3.5 sm:p-4 rounded-2xl border transition-all ${
              isDragging
                ? "border-[#d4af37] ring-2 ring-[#d4af37]/40 bg-[#1a130d]"
                : "border-[#d4af37]/25"
            }`}
          >
            {/* Header & Count */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <label className="text-xs font-bold uppercase tracking-wider text-[#d4af37] flex items-center gap-1.5">
                <Images className="w-4 h-4" />
                <span>
                  1. تصاور وزوايا السلعة <span className="text-rose-400">*</span>
                </span>
              </label>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30">
                  {images.length} / {MAX_PRODUCT_PHOTOS} تصويرة
                </span>
                <button
                  type="button"
                  onClick={() => setShowUrlInput(!showUrlInput)}
                  className="text-[11px] text-[#c5a880] hover:text-[#d4af37] flex items-center gap-1 cursor-pointer"
                  title="إضافة تصويرة بالرابط"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>رابط</span>
                </button>
              </div>
            </div>

            {/* Optional URL Adder (single or multiple URLs) */}
            {showUrlInput && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-start gap-2 mb-3">
                <textarea
                  rows={2}
                  dir="ltr"
                  value={customUrlInput}
                  onChange={(e) => setCustomUrlInput(e.target.value)}
                  placeholder="https://... (تقدر تلصق رابط واحد أو بزاف كل رابط فسطر)"
                  className="flex-1 min-w-0 w-full px-3 py-2 bg-[#0a0705] rounded-xl border border-[#d4af37]/35 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37] resize-none"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gold-metallic text-black text-xs font-bold cursor-pointer shrink-0"
                >
                  زيد الكل
                </button>
              </div>
            )}

            {/* Empty Dropzone OR Thumbnails Grid */}
            {images.length === 0 ? (
              <div
                onClick={() => galleryInputRef.current?.click()}
                className="relative w-full py-5 sm:py-7 px-3 sm:px-4 rounded-2xl border-2 border-dashed border-[#d4af37]/45 bg-[#0a0705] flex flex-col items-center justify-center text-center cursor-pointer hover:border-[#d4af37] transition-all group"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/40 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                  <Images className="w-6 h-6 sm:w-7 sm:h-7 text-[#d4af37]" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-[#fbf8f3] leading-snug">
                  حط تصاور السلعة بجميع الزوايا (الواجهة، الجنب، الداخل...)
                </span>
                <span className="text-[11px] text-[#c5a880]/80 mt-1">
                  تقدر تختار بزاف د التصاور فدقة وحدة أو تجرّهم لهنا
                </span>

                <div
                  className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2 mt-4 w-full sm:w-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gold-metallic text-[#0d0a08] font-bold text-xs flex items-center justify-center gap-1.5 shadow-md hover:opacity-95 cursor-pointer active:scale-95"
                  >
                    <Images className="w-4 h-4 shrink-0" />
                    <span>🖼️ ختار تصاور من الكالري</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-[#fbf8f3] border border-[#d4af37]/35 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <Camera className="w-4 h-4 text-[#d4af37] shrink-0" />
                    <span>📸 صوّر بالكاميرا</span>
                  </button>
                </div>

                {isUploading && (
                  <div className="absolute inset-0 bg-black/80 rounded-2xl flex flex-col items-center justify-center gap-2 z-10">
                    <Loader2 className="w-8 h-8 animate-spin text-[#d4af37]" />
                    <span className="text-xs font-bold text-[#d4af37]">
                      جاري رفع الصورة {uploadProgress.current} من {uploadProgress.total}...
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {/* Photos & Angles Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {images.map((imgSrc, idx) => {
                    const angleHint =
                      idx < ANGLE_HINTS_AR.length
                        ? ANGLE_HINTS_AR[idx]
                        : `زاوية #${idx + 1}`;
                    const isMain = idx === 0;

                    return (
                      <div
                        key={`${imgSrc.slice(0, 40)}-${idx}`}
                        className={`relative rounded-2xl overflow-hidden bg-[#0a0705] border transition-all flex flex-col ${
                          isMain
                            ? "border-[#d4af37] ring-1 ring-[#d4af37]/50 shadow-[0_0_15px_rgba(212,175,55,0.2)]"
                            : "border-[#d4af37]/25"
                        }`}
                      >
                        {/* Thumbnail Image */}
                        <div className="relative aspect-square w-full bg-black/50">
                          <Image
                            src={imgSrc}
                            alt={`Angle ${idx + 1}`}
                            fill
                            unoptimized={imgSrc.startsWith("data:")}
                            className="object-contain p-1.5"
                          />

                          {/* Angle Badge */}
                          <span
                            className={`absolute top-1.5 start-1.5 px-2 py-0.5 rounded-lg text-[10px] font-bold backdrop-blur-md ${
                              isMain
                                ? "bg-[#d4af37] text-black shadow"
                                : "bg-black/75 text-[#fbf8f3] border border-white/15"
                            }`}
                          >
                            {angleHint}
                          </span>

                          {/* Delete Angle Button */}
                          <button
                            type="button"
                            onClick={() => handleRemovePhoto(idx)}
                            className="absolute top-1.5 end-1.5 w-6 h-6 rounded-full bg-rose-950/90 hover:bg-rose-700 text-rose-200 border border-rose-500/40 flex items-center justify-center transition-colors cursor-pointer"
                            title="حذف هاد الصورة"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Controls Bar (Reorder + Set Main) */}
                        <div className="flex items-center justify-between px-1.5 py-1.5 bg-[#16110d] border-t border-white/5 text-[10px]">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMovePhoto(idx, -1)}
                              className="p-1 rounded bg-white/5 hover:bg-white/15 text-[#e8e0d5] disabled:opacity-25 cursor-pointer"
                              title="تقديم الصورة"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === images.length - 1}
                              onClick={() => handleMovePhoto(idx, 1)}
                              className="p-1 rounded bg-white/5 hover:bg-white/15 text-[#e8e0d5] disabled:opacity-25 cursor-pointer"
                              title="تأخير الصورة"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {!isMain ? (
                            <button
                              type="button"
                              onClick={() => handleSetMainPhoto(idx)}
                              className="px-2 py-0.5 rounded-lg bg-[#d4af37]/15 hover:bg-[#d4af37] text-[#d4af37] hover:text-black font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                              title="خلي هادي هي الصورة الرئيسية"
                            >
                              <Star className="w-3 h-3 shrink-0" />
                              <span>رئيسية</span>
                            </button>
                          ) : (
                            <span className="text-[10px] text-[#d4af37] font-bold px-1.5 whitespace-nowrap shrink-0">
                              الغلاف ✓
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Quick Add More Slot */}
                  {images.length < MAX_PRODUCT_PHOTOS && (
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => galleryInputRef.current?.click()}
                      className="aspect-square rounded-2xl border-2 border-dashed border-[#d4af37]/40 hover:border-[#d4af37] bg-[#0a0705] hover:bg-[#1a130d] flex flex-col items-center justify-center gap-1.5 text-center p-2 transition-all cursor-pointer"
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="w-6 h-6 animate-spin text-[#d4af37]" />
                          <span className="text-[11px] font-bold text-[#d4af37]">
                            {uploadProgress.current} / {uploadProgress.total}
                          </span>
                        </>
                      ) : (
                        <>
                          <div className="w-10 h-10 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37]">
                            <Plus className="w-5 h-5" />
                          </div>
                          <span className="text-xs font-bold text-[#fbf8f3]">
                            زيد تصاور / زوايا
                          </span>
                          <span className="text-[10px] text-[#c5a880]/75">
                            اختيار متعدد
                          </span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Action buttons underneath grid (responsive 1-col mobile, 2-col desktop) */}
                {images.length < MAX_PRODUCT_PHOTOS && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => galleryInputRef.current?.click()}
                      className="w-full py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-[#d4af37]/30 text-[#fbf8f3] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                    >
                      <Images className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                      <span>زيد من الكالري (متعدد)</span>
                    </button>

                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => cameraInputRef.current?.click()}
                      className="w-full py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-[#d4af37]/30 text-[#fbf8f3] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                    >
                      <Camera className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                      <span>صوّر زاوية بالكاميرا 📸</span>
                    </button>
                  </div>
                )}

                {isUploading && (
                  <div className="p-2.5 rounded-xl bg-[#d4af37]/10 border border-[#d4af37]/30 flex items-center justify-center gap-2 text-xs font-bold text-[#d4af37]">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>
                      جاري تحسين ورفع الصورة {uploadProgress.current} من {uploadProgress.total}...
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* STEP 2: CATEGORY SELECTOR (5 BOUTONS TACTILES) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#d4af37] mb-2">
              2. صنف السلعة
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
              {(
                [
                  { id: "SAC", label: "👜 صاك", ar: "حقائب" },
                  { id: "CHAUSSURE", label: "👠 صباط", ar: "أحذية" },
                  { id: "CHALE", label: "🧣 شال", ar: "شيلان" },
                  { id: "FOULARD", label: "🧕 سبنية", ar: "فولار" },
                  { id: "ACCESSOIRE", label: "💍 إكسسوار", ar: "مجوهرات" },
                ] as const
              ).map((cat, idx) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`py-2 px-1.5 rounded-2xl border text-center transition-all cursor-pointer ${
                    idx === 4 ? "col-span-2 sm:col-span-1" : ""
                  } ${
                    category === cat.id
                      ? "bg-gold-metallic text-[#0d0a08] font-bold border-[#d4af37] shadow-md scale-[1.02]"
                      : "bg-[#120e0b] border-[#d4af37]/25 text-[#f6f3ee] hover:bg-white/5"
                  }`}
                >
                  <span className="block text-xs font-bold truncate">{cat.label}</span>
                  <span className="block text-[10px] opacity-80 truncate">{cat.ar}</span>
                </button>
              ))}
            </div>
          </div>

          {/* STEP 3: PRICE WITH RAPID BUTTONS */}
          <div className="bg-[#120e0b] p-3.5 rounded-2xl border border-[#d4af37]/25">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#d4af37] mb-1.5">
              3. الثمن بالدرهم (DH) <span className="text-rose-400">*</span>
            </label>
            <div className="flex items-stretch gap-2 mb-2 min-w-0">
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="مثال: 280"
                className="flex-1 w-full min-w-0 h-12 sm:h-[52px] px-3.5 sm:px-4 bg-[#0a0705] rounded-xl border border-[#d4af37]/40 text-lg sm:text-xl font-extrabold font-sans tabular-nums text-[#f5d67b] caret-[#d4af37] placeholder:text-[#c5a880]/55 placeholder:text-sm sm:placeholder:text-base placeholder:font-semibold focus:outline-none focus:border-[#d4af37] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="h-12 sm:h-[52px] inline-flex items-center justify-center text-sm font-bold text-[#d4af37] px-3.5 sm:px-4 bg-[#1c1510] rounded-xl border border-[#d4af37]/30 shrink-0 whitespace-nowrap">
                درهم
              </span>
            </div>

            {/* Quick Price Pills (single horizontal scroll row on mobile) */}
            <div className="flex sm:flex-wrap items-center gap-1.5 pt-1 overflow-x-auto pb-1 scrollbar-none">
              {QUICK_PRICES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPrice(p)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                    price === p
                      ? "bg-gold-metallic text-[#0d0a08] shadow-sm"
                      : "bg-[#1c1510] text-[#c5a880] border border-[#d4af37]/20 hover:border-[#d4af37]/60"
                  }`}
                >
                  {p} درهم
                </button>
              ))}
            </div>
          </div>

          {/* STEP 4: QUICK MODEL PRESETS */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#d4af37] mb-1.5">
              4. اسم وموديل السلعة (ختاري أو كتبي)
            </label>
            <div className="flex sm:flex-wrap items-center gap-1.5 mb-2.5 overflow-x-auto pb-1 scrollbar-none">
              {QUICK_PRESETS[category].map((preset) => (
                <button
                  key={preset.fr}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className={`px-2.5 py-1.5 sm:py-1 rounded-xl text-[11px] font-semibold transition-all cursor-pointer shrink-0 ${
                    nameAr === preset.ar || name === preset.fr
                      ? "bg-[#d4af37] text-black font-bold"
                      : "bg-[#16110d] text-[#c5a880] border border-[#d4af37]/25 hover:border-[#d4af37]"
                  }`}
                >
                  {preset.ar}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                dir="rtl"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                placeholder="اسم السلعة بالعربية (مثال: حقيبة يد فاخرة)"
                className="w-full px-3.5 py-2.5 bg-[#0d0a08] rounded-xl border border-[#d4af37]/30 text-sm sm:text-xs text-[#f6f3ee] placeholder-[#e8e0d5]/30 focus:outline-none focus:border-[#d4af37]"
              />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="الاسم بالفرنسية (اختياري: Sac Cuir Chic)"
                className="w-full px-3.5 py-2.5 bg-[#0d0a08] rounded-xl border border-[#d4af37]/30 text-sm sm:text-xs text-[#f6f3ee] placeholder-[#e8e0d5]/30 focus:outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>

          {/* STEP 5: VISIBILITÉ EN FAÇADE */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 sm:p-3.5 rounded-2xl bg-[#120e0b] border border-[#d4af37]/25">
            <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
              <Star
                className={`w-5 h-5 flex-shrink-0 mt-0.5 sm:mt-0 ${
                  featured ? "fill-amber-400 text-amber-400" : "text-[#c5a880]/60"
                }`}
              />
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#fbf8f3] block leading-snug">
                  ⭐ عرض فالواجهة الرئيسية للموقع (Vitrine)
                </span>
                <span className="text-[10px] text-[#c5a880]/70 block leading-snug">
                  كتخلي السلعة تبان الأولى فواجهة المتجر للعموم
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFeatured(!featured)}
              className={`w-full sm:w-auto px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 shrink-0 ${
                featured
                  ? "bg-amber-400 text-black shadow-md font-extrabold"
                  : "bg-white/10 text-[#c5a880] border border-white/10"
              }`}
            >
              {featured ? "⭐ فالواجهة" : "☆ عادي"}
            </button>
          </div>

          {/* DETAILED MODE FIELDS */}
          {formMode === "detailed" && (
            <div className="space-y-3 pt-2 border-t border-[#d4af37]/15">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#d4af37] mb-1">
                  وصف السلعة بالتفصيل (بالعربية والفرنسية)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <textarea
                    rows={2}
                    dir="rtl"
                    value={descriptionAr}
                    onChange={(e) => setDescriptionAr(e.target.value)}
                    placeholder="الوصف بالعربية: المادة، الجلد، القياس..."
                    className="w-full px-3.5 py-2 bg-[#0d0a08] rounded-xl border border-[#d4af37]/30 text-sm sm:text-xs text-[#f6f3ee] placeholder-[#e8e0d5]/30 focus:outline-none focus:border-[#d4af37] resize-none"
                  />
                  <textarea
                    rows={2}
                    dir="ltr"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Description en français (matière, dimensions...)"
                    className="w-full px-3.5 py-2 bg-[#0d0a08] rounded-xl border border-[#d4af37]/30 text-sm sm:text-xs text-[#f6f3ee] placeholder-[#e8e0d5]/30 focus:outline-none focus:border-[#d4af37] resize-none"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl bg-[#0d0a08] border border-[#d4af37]/25">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[#f6f3ee]">
                  <input
                    type="checkbox"
                    checked={inStock}
                    onChange={(e) => setInStock(e.target.checked)}
                    className="w-4 h-4 accent-[#d4af37]"
                  />
                  <span>متوفر فالمخزون (En stock)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[#d4af37]">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="w-4 h-4 accent-[#d4af37]"
                  />
                  <span>⭐ منتج مميز (Coup de cœur)</span>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Modal Action Bar */}
        <div className="bg-[#120e0b] p-3 sm:p-4 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-[#d4af37]/25 flex flex-col sm:flex-row gap-2 shrink-0">
          {!isEditing && (
            <button
              type="button"
              disabled={isSubmitting || isUploading}
              onClick={() => handleSaveProduct(true)}
              className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer active:scale-95 disabled:opacity-40"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Zap className="w-4 h-4 fill-white" />
                  <span>حفظ وسلعة موراها ⚡</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            disabled={isSubmitting || isUploading}
            onClick={() => handleSaveProduct(false)}
            className="flex-1 py-3 px-4 rounded-xl bg-gold-metallic text-[#0d0a08] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-[0_4px_15px_rgba(212,175,55,0.25)] hover:opacity-95 transition-all cursor-pointer active:scale-95 disabled:opacity-40"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span>{isEditing ? "حفظ التعديلات" : "حفظ ونشر السلعة"}</span>
            )}
          </button>
        </div>
        </>
        )}
      </div>
    </div>
  );
}
