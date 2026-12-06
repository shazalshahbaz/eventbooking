import { motion } from "framer-motion";
import Container from "../ui/Container.jsx";

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <section className="relative isolate overflow-hidden py-12 sm:py-16">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-72 bg-gradient-to-b from-brand-100/70 to-transparent dark:from-brand-700/15" />
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-brand-600/5 dark:border-white/10 dark:bg-navy-900 sm:p-8"
        >
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 dark:text-white">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </motion.div>
        {footer && <div className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">{footer}</div>}
      </Container>
    </section>
  );
}