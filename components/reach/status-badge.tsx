import { getReachStatus, type ReachStatusContext } from "@/lib/reach/labels";

type StatusBadgeProps = {
  status: string;
  context?: ReachStatusContext;
  className?: string;
};

export function StatusBadge({ status, context = "default", className = "" }: StatusBadgeProps) {
  const { label, icon, tone } = getReachStatus(status, context);
  return <span className={`reach-status-badge reach-status-badge--${tone} ${className}`.trim()} aria-label={`Status: ${label}`} title={label}>
    <span aria-hidden="true" className="reach-status-badge-icon">{icon}</span>
    <span>{label}</span>
  </span>;
}
