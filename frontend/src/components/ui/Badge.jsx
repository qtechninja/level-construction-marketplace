const STATUS_MAP = {
  open: { cls: 'badge-success', label: 'Open' },
  awarded: { cls: 'badge-primary', label: 'Awarded' },
  closed: { cls: 'badge-warning', label: 'Closed' },
  pending: { cls: 'badge-warning', label: 'Pending' },
  accepted: { cls: 'badge-success', label: 'Accepted' },
  rejected: { cls: 'badge-danger', label: 'Not selected' },
  contractor: { cls: 'badge-primary', label: 'Contractor' },
  engineer: { cls: 'badge-success', label: 'Engineer' },
};

export default function Badge({ status, variant, children }) {
  if (status && STATUS_MAP[status]) {
    const { cls, label } = STATUS_MAP[status];
    return <span className={cls}>{children || label}</span>;
  }
  const cls = variant ? `badge-${variant}` : 'badge bg-gray-100 text-gray-700';
  return <span className={cls}>{children}</span>;
}
