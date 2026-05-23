const variants = {
  primary: 'badge-primary',
  success: 'badge-success',
  warning: 'badge-warning',
  danger: 'badge-danger',
  gray: 'badge bg-gray-100 text-gray-600',
};

export default function Badge({ children, variant = 'gray' }) {
  return (
    <span className={variants[variant] || variants.gray}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const map = {
    open: { label: 'Open', variant: 'success' },
    active: { label: 'Active', variant: 'primary' },
    completed: { label: 'Completed', variant: 'gray' },
    pending: { label: 'Pending', variant: 'warning' },
    accepted: { label: 'Accepted', variant: 'success' },
    rejected: { label: 'Not Selected', variant: 'danger' },
  };
  const { label, variant } = map[status] || { label: status, variant: 'gray' };
  return <Badge variant={variant}>{label}</Badge>;
}
