import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ChevronDown,
  Package,
  List,
  Menu,
  X,
  Users,
  LayoutGrid,
  Calculator,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export function Sidebar() {
  const location = useLocation();
  const { hasPermission, canAccess } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);

  const toggleMenu = (menuName: string) => {
    setExpandedMenu(expandedMenu === menuName ? null : menuName);
  };

  const isActive = (path: string) => {
    return (
      location.pathname === path || location.pathname.startsWith(path + "/")
    );
  };

  const checkAccess = (item: any) => {
    // If item has a module field, check module access
    if (item.module) {
      return canAccess(item.module);
    }
    // Otherwise check permission
    if (item.permission) {
      return hasPermission(item.permission);
    }
    // No restriction
    return true;
  };

  const menuItems = [
    {
      label: "Category/Unit",
      icon: Package,
      module: "CATEGORY_UNIT",
      submenu: [
        {
          label: "Create Category",
          path: "/create-category",
          permission: "category_add",
        },
        {
          label: "Create Sub Category",
          path: "/create-subcategory",
          permission: "subcategory_add",
        },
        { label: "Create Unit", path: "/create-unit", permission: "unit_add" },
        {
          label: "Create Vendor",
          path: "/create-vendor",
          permission: "vendor_add",
        },
      ],
    },
    {
      label: "Raw Material",
      path: "/raw-materials",
      icon: Package,
      module: "RAW_MATERIAL",
    },
    {
      label: "Labour",
      path: "/labour",
      icon: Users,
      module: "LABOUR",
    },
    {
      label: "Raw Material Costing",
      path: "/rmc",
      icon: List,
      module: "RAW_MATERIAL_COSTING",
    },
    {
      label: "Costing Calculator",
      path: "/costing-calculator",
      icon: Calculator,
      module: "RAW_MATERIAL_COSTING",
    },
    {
      label: "User Management",
      path: "/users",
      icon: Users,
      module: "USER_MANAGEMENT",
    },
    {
      label: "OP Cost Management",
      path: "/op-cost",
      icon: Calculator,
      module: "OP_COST",
    },
    {
      label: "Manual Op Cost / Kg",
      path: "/manual-op-cost",
      icon: Calculator,
      module: "OP_COST",
    },
  ];

  const renderSubmenu = (submenu: any[], level = 0, parentLabel?: string) => {
    // Filter items by permission/module
    const filteredSubmenu = submenu.filter((item) => checkAccess(item));

    if (filteredSubmenu.length === 0) return null;

    return (
      <div className={`mt-2 space-y-1 ml-${level * 4} pl-0`}>
        {filteredSubmenu.map((subitem, subindex) => {
          const hasNested =
            Array.isArray(subitem.submenu) && subitem.submenu.length;
          if (hasNested) {
            const open = expandedMenu === subitem.label;
            return (
              <div key={subindex}>
                <button
                  onClick={() => toggleMenu(subitem.label)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive(subitem.submenu[0]?.path || "")
                      ? "text-white bg-blue-600/40"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/40"
                  }`}
                >
                  <span>{subitem.label}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-standard ${open ? "rotate-180" : ""}`}
                  />
                </button>
                {open && (
                  <div className="ml-4 border-l-2 border-blue-500/40 pl-4">
                    {renderSubmenu(subitem.submenu, level + 1, subitem.label)}
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={subindex}
              to={subitem.path}
              onClick={() => {
                // Close mobile sidebar, but keep the parent submenu expanded so it remains open when returning
                setIsOpen(false);
                if (parentLabel) setExpandedMenu(parentLabel);
              }}
              className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive(subitem.path)
                  ? "bg-orange-100/60 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 border-l-3 border-orange-600 pl-5"
                  : "text-muted-foreground hover:text-foreground dark:hover:text-sidebar-foreground hover:bg-surface-variant dark:hover:bg-slate-800/30"
              }`}
            >
              {subitem.label}
            </Link>
          );
        })}
      </div>
    );
  };

  return (
    <>
      {/* Mobile menu button - Material Design */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 sm:top-5 left-4 z-50 md:hidden bg-white dark:bg-surface p-3 rounded-lg shadow-elevation-4 dark:shadow-elevation-8 hover:shadow-elevation-8 dark:hover:shadow-elevation-12 transition-all text-primary dark:text-primary"
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Sidebar overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar - Materialize Dark Theme */}
      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-slate-800 dark:bg-slate-900 border-r border-slate-700 overflow-y-auto z-40 transition-transform duration-300 md:translate-x-0 shadow-elevation-8 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Materialize Logo/Brand */}
        <div className="px-6 py-4 border-b border-slate-700 flex items-center gap-2 mb-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">M</span>
          </div>
          <span className="text-white font-bold text-lg">Hanuram</span>
          <button onClick={() => setIsOpen(false)} className="ml-auto md:hidden">
            <ChevronDown className="w-5 h-5 text-slate-400 rotate-90" />
          </button>
        </div>

        <nav className="p-4 space-y-1">
          {menuItems
            .filter((item) => checkAccess(item))
            .map((item, index) => (
              <div key={index}>
                {item.submenu ? (
                  <div>
                    <button
                    onClick={() => toggleMenu(item.label)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                      isActive(item.submenu[0]?.path || "")
                        ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-elevation-2"
                        : "text-slate-300 hover:text-white hover:bg-slate-700/50"
                    }`}
                  >
                      <div className="flex items-center gap-3">
                        {item.icon && <item.icon className="w-5 h-5" />}
                        <span>{item.label}</span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-standard ${
                          expandedMenu === item.label ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {expandedMenu === item.label && (
                      <div className="mt-2 ml-4 border-l-2 border-slate-200 dark:border-slate-700 pl-4">
                        {renderSubmenu(item.submenu)}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    to={item.path!}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                      isActive(item.path!)
                        ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-elevation-2"
                        : "text-slate-300 hover:text-white hover:bg-slate-700/50"
                    }`}
                  >
                    {item.icon && <item.icon className="w-5 h-5" />}
                    <span>{item.label}</span>
                  </Link>
                )}
              </div>
            ))}
        </nav>
      </aside>

      {/* Main content wrapper - offset from sidebar */}
      <div className="hidden md:block md:ml-64" />
    </>
  );
}
