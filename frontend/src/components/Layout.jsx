import Navbar from "./Navbar";
import { cn } from "../utils/cn";

export default function Layout({ children, wide = false }) {
  return (
    <div className="min-h-screen bg-transparent text-on-surface dark:bg-slate-950/90 dark:text-slate-100">
      <Navbar variant="app" />
      <main
        className={cn(
          "mx-auto",
          wide
            ? "max-w-[96vw] px-3 pb-4 pt-20 sm:px-5"
            : "max-w-7xl px-4 pb-12 pt-24 sm:px-6 lg:px-8"
        )}
      >
        {children}
      </main>
    </div>
  );
}
