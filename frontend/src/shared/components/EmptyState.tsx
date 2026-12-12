/*
 * SAMS · Nhóm 8 · Thành phần giao diện thông báo trạng thái rỗng (Empty State) theo quy chuẩn thiết kế UI/UX
 * Quy ước lập trình — Bùi Trần Thanh Tùng
 */
import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'Không có dữ liệu',
  description = 'Chưa có bản ghi nào phù hợp với bộ lọc tìm kiếm hiện tại.',
  actionText,
  onAction
}) => {
  return (
    <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-slate-700 bg-slate-900/30">
      <div className="w-12 h-12 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
        <Inbox className="w-6 h-6" />
      </div>
      <h4 className="text-sm font-bold text-white mb-1">{title}</h4>
      <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">{description}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-sky-400 rounded-xl text-xs font-semibold transition"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};
