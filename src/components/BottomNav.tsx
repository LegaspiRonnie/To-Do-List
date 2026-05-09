import { Link, useLocation } from "@tanstack/react-router";
import { Home, Calendar, BarChart3, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { to: "/", label: "Today", icon: Home },
  { to: "/upcoming", label: "Upcoming", icon: Calendar },
  { to: "/calendar", label: "Calendar", icon: BarChart3 },
  { to: "/completed", label: "Done", icon: CheckCircle2 },
];

export function BottomNav() {
  const { pathname } = useLocation();
  return (
    <nav className="glass safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-border">
      <ul className="mx-auto flex max-w-md items-stretch justify-around px-2 pt-2">
        {items.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <li key={to} className="flex-1">
              <Link
                to={to}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl px-3 py-2 text-xs font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className={cn("h-5 w-5 transition-transform", active && "scale-110")} />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
