import logo1 from "@/imports/logo1.svg";
import { Link, NavLink, Outlet } from "react-router";
import {
  LayoutDashboard,
  Store,
  Users,
  Receipt,
  CreditCard,
  Settings,
  Moon,
  Sun,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Building2,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useState } from "react";
import { useAuth, getAuthDisplayName } from "../context/auth-context";
import { useAccount } from "../context/account-context";
import { useAccountPaths } from "../hooks/use-account-paths";
import { Avatar, AvatarFallback } from "./ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

const activeNavClass =
  "bg-[#000943] dark:bg-[#1EE200] text-white dark:text-black";
const inactiveNavClass =
  "text-muted-foreground hover:bg-accent hover:text-foreground";

const navItems = [
  { label: "Inicio", icon: LayoutDashboard, end: true, pathKey: "home" as const },
  { label: "Tiendas", icon: Store, pathKey: "stores" as const },
  { label: "Equipo", icon: Users, pathKey: "team" as const },
  { label: "Suscripciones", icon: CreditCard, pathKey: "subscriptions" as const },
  { label: "Facturación", icon: Receipt, pathKey: "billing" as const },
  { label: "Ajustes", icon: Settings, pathKey: "settings" as const },
];

export function AccountLayout() {
  const paths = useAccountPaths();
  const { membership, role } = useAccount();
  const { theme, setTheme } = useTheme();
  const { user, logout, isDevMockAuth } = useAuth();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const userName = user ? getAuthDisplayName(user) : "Comercio";
  const accountLabel =
    membership.tradeName || membership.accountName || "Mi cuenta";
  const userInitials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside
        className={`hidden lg:flex lg:flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300 ${
          isSidebarCollapsed ? "lg:w-20" : "lg:w-64"
        }`}
      >
        <div
          className={`p-6 flex items-center ${isSidebarCollapsed ? "justify-center" : "justify-between"}`}
        >
          {!isSidebarCollapsed && (
            <div className="flex flex-col gap-1 min-w-0">
              <img src={logo1} alt="BROU" className="h-8" />
                <Badge variant="secondary" className="w-fit text-xs truncate max-w-full">
                  Brou Shop
                </Badge>
            </div>
          )}
          <button
            type="button"
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="p-2 rounded-lg hover:bg-accent transition-colors"
            aria-label={isSidebarCollapsed ? "Expandir menú" : "Colapsar menú"}
          >
            {isSidebarCollapsed ? (
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            ) : (
              <ChevronLeft className="w-5 h-5 text-muted-foreground" />
            )}
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={paths[item.pathKey]}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center ${isSidebarCollapsed ? "justify-center" : "gap-3"} px-3 py-2.5 rounded-lg transition-colors ${
                  isActive ? activeNavClass : inactiveNavClass
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-[#1EE200] dark:text-black" : ""}`}
                  />
                  {!isSidebarCollapsed && <span>{item.label}</span>}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div
          className={`p-4 border-t border-sidebar-border ${isSidebarCollapsed ? "flex justify-center" : ""}`}
        >
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className={`flex items-center text-sidebar-foreground ${isSidebarCollapsed ? "justify-center p-2" : "gap-3 w-full px-3 py-2.5"} rounded-lg hover:bg-accent transition-colors`}
          >
            {theme === "dark" ? (
              <Sun className="w-5 h-5 text-[#1EE200]" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
            {!isSidebarCollapsed && (
              <span>{theme === "dark" ? "Modo claro" : "Modo oscuro"}</span>
            )}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between px-4 lg:px-6 py-4 bg-card border-b border-border">
          <div className="flex items-center gap-3 min-w-0">
            <img src={logo1} alt="BROU" className="h-7 lg:hidden shrink-0" />
            <div className="hidden lg:block min-w-0">
              <p className="text-sm font-medium truncate">{accountLabel}</p>
              <p className="text-xs text-muted-foreground truncate">
                Cuenta · rol {role}
              </p>
            </div>
            {paths.accountId && (
              <Button variant="outline" size="sm" className="hidden sm:inline-flex" asChild>
                <Link to={paths.select}>
                  <Building2 className="w-4 h-4 mr-2" />
                  Cambiar cuenta
                </Link>
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2 lg:gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-3 hover:bg-accent px-3 py-2 rounded-lg transition-colors">
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden lg:block text-left">
                  <p className="text-sm font-medium">{userName}</p>
                  <p className="text-xs text-muted-foreground">{role}</p>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Mi perfil</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to={paths.select}>Mis cuentas</Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={logout}
                  className="text-red-600 dark:text-red-400"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Cerrar sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 overflow-auto pb-16 lg:pb-0">
          <div className="mx-auto max-w-7xl p-4 md:p-6 lg:p-8">
            {isDevMockAuth && (
              <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                Modo demo local: el backend aún no acepta login merchant. Puedes
                navegar la UI; las llamadas a la API fallarán hasta que backend
                habilite <code className="text-xs">POST /login</code> para comercio.
              </div>
            )}
            <Outlet />
          </div>
        </main>

        <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border flex items-center justify-around py-2 z-10">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={paths[item.pathKey]}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 px-2 py-2 min-w-[64px] ${isActive ? "text-[#1EE200]" : "text-muted-foreground"}`
              }
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[10px]">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
