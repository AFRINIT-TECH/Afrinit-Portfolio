export function toHref(to = "home") {
  if (!to || to === "home" || to === "/") return "/";
  if (to === "people") return "/team";
  if (to === "get-a-quote") return "/quote";
  if (to === "services") return "/solutions";
  if (to.startsWith("/")) return to;
  return `/${to}`;
}

export function AppLink({
  to = "home",
  navParams = null,
  onNavigate,
  onClick,
  children,
  className = "",
  ...props
}) {
  const href = toHref(to);

  const handleClick = (event) => {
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
    if (onNavigate) {
      event.preventDefault();
      onNavigate(to, navParams);
    }
  };

  return (
    <a href={href} onClick={handleClick} className={className} {...props}>
      {children}
    </a>
  );
}

export default AppLink;
