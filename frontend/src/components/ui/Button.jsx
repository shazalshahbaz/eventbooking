import { Link } from "react-router-dom";

const variants = {
  primary: "bg-brand-600 text-white hover:bg-brand-700",
  outline: "border border-brand-600 text-brand-600 hover:bg-brand-50",
  ghost: "text-slate-600 hover:bg-slate-100",
};

export default function Button({
  children,
  variant = "primary",
  to,
  className = "",
  ...props
}) {
  const styles = `inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition ${variants[variant]} ${className}`;

  if (to) {
    return (
      <Link to={to} className={styles}>
        {children}
      </Link>
    );
  }

  return (
    <button className={styles} {...props}>
      {children}
    </button>
  );
}