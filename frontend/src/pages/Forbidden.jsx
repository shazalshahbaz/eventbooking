import { ShieldAlert } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";

export default function Forbidden() {
  return (
    <Container className="py-24 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300">
        <ShieldAlert size={30} aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-4xl font-extrabold text-navy-900 dark:text-white">403</h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">You do not have permission to view this page.</p>
      <Button to="/" className="mt-8">Go Home</Button>
    </Container>
  );
}