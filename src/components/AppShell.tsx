import { BottomNav } from "@/components/BottomNav";
import { FabAddButton } from "@/components/TaskDialog";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/ThemeProvider";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-[var(--gradient-hero)]">
        <main className="mx-auto max-w-md px-4 pb-32">{children}</main>
        <FabAddButton />
        <BottomNav />
        <Toaster position="top-center" />
      </div>
    </ThemeProvider>
  );
}
