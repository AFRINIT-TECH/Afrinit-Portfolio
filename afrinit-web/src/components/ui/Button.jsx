import { toHref } from "./AppLink";

const VARIANT_CLASSES = {
  primary:
    "border border-[#6d001a] bg-[#6d001a] text-white shadow-[0_1px_2px_rgba(0,0,0,0.08),0_8px_18px_-10px_rgba(109,0,26,0.65)] hover:border-[#4d0012] hover:bg-[#4d0012] hover:shadow-[0_2px_4px_rgba(0,0,0,0.12),0_10px_22px_-10px_rgba(77,0,18,0.75)]",
  secondary:
    "border border-black/15 bg-white text-black shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-[#6d001a]/60 hover:bg-[#6d001a]/[0.04] hover:text-[#6d001a]",
  dark:
    "border border-black bg-black text-white shadow-sm hover:border-[#6d001a] hover:bg-[#6d001a] hover:shadow-md",
  onDark:
    "border border-white/15 bg-[#6d001a] text-white shadow-[0_8px_22px_-10px_rgba(109,0,26,0.85)] hover:border-white hover:bg-white hover:text-black focus-visible:ring-offset-black",
};

const SIZE_CLASSES = {
  sm: "px-4 py-2 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3.5 text-sm sm:px-7 sm:py-4",
};

const BASE_CLASSES =
  "group relative inline-flex cursor-pointer items-center justify-center overflow-hidden whitespace-nowrap rounded-full font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d001a] focus-visible:ring-offset-2 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100";

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  contentClassName = "gap-2.5",
  type = "button",
  href,
  to,
  navParams = null,
  onNavigate,
  onClick,
  ...props
}) {
  const variantClass = VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary;
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES.md;
  const hasSheen = variant === "primary" || variant === "dark" || variant === "onDark";
  const resolvedHref = href || (to ? toHref(to) : undefined);

  const innerContent = (
    <>
      {hasSheen && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.12] to-transparent opacity-100 transition-opacity duration-200 group-hover:opacity-0"
        />
      )}
      <span
        className={`relative z-10 inline-flex items-center justify-center ${contentClassName}`}
      >
        {children}
      </span>
    </>
  );

  if (resolvedHref) {
    const handleAnchorClick = (event) => {
      if (onClick) onClick(event);
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      ) {
        return;
      }
      if (onNavigate && to) {
        event.preventDefault();
        onNavigate(to, navParams);
      }
    };

    return (
      <a
        href={resolvedHref}
        onClick={handleAnchorClick}
        className={`${BASE_CLASSES} ${variantClass} ${sizeClass} ${className}`.trim()}
        {...props}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={`${BASE_CLASSES} ${variantClass} ${sizeClass} ${className}`.trim()}
      {...props}
    >
      {innerContent}
    </button>
  );
}

export default Button;
