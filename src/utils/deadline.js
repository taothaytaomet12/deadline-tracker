const PRIORITY_ORDER = { high: 1, medium: 2, low: 3 };

const PRIORITY_META = {
  high: { label: 'Cao', className: 'bg-rose-100 text-rose-700 border border-rose-200' },
  medium: { label: 'Trung bình', className: 'bg-amber-100 text-amber-700 border border-amber-200' },
  low: { label: 'Thấp', className: 'bg-emerald-100 text-emerald-700 border border-emerald-200' }
};

const STATUS_META = {
  pending: { label: 'Chờ xử lý', className: 'bg-slate-100 text-slate-700 border border-slate-200' },
  in_progress: { label: 'Đang làm', className: 'bg-sky-100 text-sky-700 border border-sky-200' },
  completed: { label: 'Hoàn thành', className: 'bg-violet-100 text-violet-700 border border-violet-200' }
};

function sortDeadlines(deadlines) {
  return [...deadlines].sort((a, b) => {
    const dateCompare = new Date(a.due_date) - new Date(b.due_date);
    if (dateCompare !== 0) return dateCompare;
    return (PRIORITY_ORDER[a.priority] || 99) - (PRIORITY_ORDER[b.priority] || 99);
  });
}

function toDateValue(dateString) {
  if (!dateString) return '';

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(new Date(dateString));
}

function daysLeft(dateString) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateString);
  due.setHours(0, 0, 0, 0);
  return Math.round((due - today) / 86400000);
}

function getDeadlineProgressMeta(dateString, status) {
  if (status === 'completed') {
    return { label: 'Đã hoàn thành', className: 'text-violet-700' };
  }

  const diff = daysLeft(dateString);
  if (diff < 0) {
    return { label: `Quá hạn ${Math.abs(diff)} ngày`, className: 'text-rose-600' };
  }
  if (diff === 0) {
    return { label: 'Đến hạn hôm nay', className: 'text-amber-600' };
  }
  if (diff <= 3) {
    return { label: `Còn ${diff} ngày`, className: 'text-amber-600' };
  }
  return { label: `Còn ${diff} ngày`, className: 'text-emerald-600' };
}

function enrichDeadline(deadline) {
  return {
    ...deadline,
    dueDateLabel: formatDate(deadline.due_date),
    dueDateValue: toDateValue(deadline.due_date),
    priorityMeta: PRIORITY_META[deadline.priority] || PRIORITY_META.low,
    statusMeta: STATUS_META[deadline.status] || STATUS_META.pending,
    progressMeta: getDeadlineProgressMeta(deadline.due_date, deadline.status)
  };
}

function buildSummary(deadlines) {
  const overdue = deadlines.filter(item => item.status !== 'completed' && daysLeft(item.due_date) < 0).length;
  const highPriority = deadlines.filter(item => item.priority === 'high').length;

  return {
    total: deadlines.length,
    pending: deadlines.filter(item => item.status === 'pending').length,
    in_progress: deadlines.filter(item => item.status === 'in_progress').length,
    completed: deadlines.filter(item => item.status === 'completed').length,
    overdue,
    highPriority
  };
}

module.exports = {
  PRIORITY_META,
  STATUS_META,
  sortDeadlines,
  enrichDeadline,
  buildSummary,
  formatDate,
  toDateValue,
  daysLeft
};
