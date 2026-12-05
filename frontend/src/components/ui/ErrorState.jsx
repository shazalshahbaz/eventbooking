import { AlertTriangle, RotateCw } from "lucide-react";
import Button from "./Button.jsx";

export default function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50 px-6 py-14 text-center dark:border-red-500/30 dark:bg-red-500/10"
    >
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-300">
        <AlertTriangle size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-xl font-bold text-red-800 dark:text-red-200">Something went wrong</h2>
      <p className="mt-2 text-red-700 dark:text-red-300">{message}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="outline" className="mt-6">
          <RotateCw size={16} aria-hidden="true" /> Try again
        </Button>
      )}
    </div>
  );
} 