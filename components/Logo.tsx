export default function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 34 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <rect width="34" height="34" rx="4" fill="#BE1622" />
        <rect x="5" y="9" width="10" height="5" fill="white" />
        <rect x="17" y="9" width="12" height="5" fill="white" />
        <rect x="5" y="15" width="14" height="5" fill="white" />
        <rect x="21" y="15" width="8" height="5" fill="white" />
        <rect x="5" y="21" width="8" height="4" fill="white" />
        <rect x="15" y="21" width="14" height="4" fill="white" />
      </svg>
      <div className="flex flex-col leading-tight">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500">
          wienerberger
        </span>
        <span className="text-sm font-semibold text-ink-900">
          Customer Portal
        </span>
      </div>
    </div>
  );
}
