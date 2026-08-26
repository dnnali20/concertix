function Badge({
  children,
  variant = "default", // 'default' | 'upcoming' | 'selling_fast' | 'sold_out' | 'completed' | 'cancelled' | 'paid' | 'pending' | 'rejected' | 'violet' | 'emerald' | 'amber' | 'rose'
  size = "md", // 'sm' | 'md' | 'lg'
  className = "",
}) {
  const sizeClasses = {
    sm: "px-2.5 py-0.5 text-[10px]",
    md: "px-3 py-1 text-xs",
    lg: "px-4 py-1.5 text-xs",
  };

  const getVariantStyles = () => {
    switch (variant?.toLowerCase()) {
      case "upcoming":
      case "violet":
      case "confirmed":
        return {
          container: "bg-violet-950/40 text-violet-300 border-violet-500/30 backdrop-blur-md",
          dot: "bg-violet-400 animate-pulse",
        };

      case "selling_fast":
      case "fuchsia":
      case "pink":
        return {
          container: "bg-fuchsia-950/40 text-fuchsia-300 border-fuchsia-500/30 backdrop-blur-md",
          dot: "bg-fuchsia-400 animate-ping",
        };

      case "paid":
      case "completed":
      case "success":
      case "emerald":
        return {
          container: "bg-emerald-950/40 text-emerald-300 border-emerald-500/30 backdrop-blur-md",
          dot: "bg-emerald-400",
        };

      case "pending":
      case "amber":
      case "warning":
        return {
          container: "bg-amber-950/40 text-amber-300 border-amber-500/30 backdrop-blur-md",
          dot: "bg-amber-400 animate-pulse",
        };

      case "sold_out":
      case "cancelled":
      case "rejected":
      case "failed":
      case "rose":
      case "danger":
        return {
          container: "bg-rose-950/40 text-rose-300 border-rose-500/30 backdrop-blur-md",
          dot: "bg-rose-400",
        };

      default:
        return {
          container: "bg-white/[0.06] text-neutral-300 border-white/[0.08] backdrop-blur-md",
          dot: "bg-neutral-400",
        };
    }
  };

  const { container, dot } = getVariantStyles();

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-bold uppercase tracking-wider transition-colors ${sizeClasses[size] || sizeClasses.md} ${container} ${className}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
      <span>{children}</span>
    </span>
  );
}

export default Badge;
