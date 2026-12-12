/*
 * SAMS · Nhóm 8 · Thành phần giao diện xử lý và hiển thị thông báo lỗi tập trung (Error Boundary / Fallback)
 * Quy ước lập trình — Bùi Trần Thanh Tùng
 */
import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface ErrorFallbackProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorFallback: React.FC<ErrorFallbackProps> = ({
  title = 'Đã xảy ra lỗi tác nghiệp',
  message = 'Không thể tải dữ liệu từ máy chủ. Vui lòng kiểm tra kết nối và thử lại.',
  onRetry
}) => {
  return (
    <div className="p-6 rounded-2xl bg-rose-950/40 border border-rose-800/80 text-rose-300 text-center my-4">
      <div className="w-10 h-10 rounded-full bg-rose-900/60 text-rose-400 flex items-center justify-center mx-auto mb-2">
        <AlertCircle className="w-5 h-5" />
      </div>
      <h4 className="text-sm font-bold text-rose-200 mb-1">{title}</h4>
      <p className="text-xs text-rose-300/80 max-w-md mx-auto mb-4">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-rose-800 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Thử lại</span>
        </button>
      )}
    </div>
  );
};
