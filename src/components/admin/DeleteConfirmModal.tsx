"use client";

import { AlertTriangle, Trash2, X, Loader2 } from "lucide-react";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  productName: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isDeleting: boolean;
}

export default function DeleteConfirmModal({
  isOpen,
  productName,
  onClose,
  onConfirm,
  isDeleting,
}: DeleteConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" dir="rtl">
      <div className="relative w-full max-w-sm bg-white border border-rose-200 rounded-[28px] shadow-2xl p-6 text-center text-[#1a1614]">
        <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4 border border-rose-200">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <h3 className="text-lg font-bold font-serif-luxury text-[#1a1614] mb-2">
          واش باغي تمسح هاد السلعة ؟
        </h3>
        <p className="text-xs text-[#6b6259] mb-6 leading-relaxed">
          واش متأكد باغي تمسح نهائياً السلعة <strong className="text-rose-700">&quot;{productName}&quot;</strong> ؟ هاد العملية ما يمكنش ترجع فيها.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="py-3 px-4 rounded-full bg-[#faf8f5] hover:bg-[#f0ebe4] text-xs font-bold text-[#1a1614] border border-[#e2dcd3] transition-colors cursor-pointer"
          >
            إلغاء
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="py-3 px-4 rounded-full bg-rose-600 hover:bg-rose-500 text-xs font-bold uppercase tracking-wider text-white shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
          >
            {isDeleting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                <span>مسح نهائياً</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
