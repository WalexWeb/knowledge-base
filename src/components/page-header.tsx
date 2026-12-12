"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Map, Zap, Trophy, Network, TreePine, Route } from "lucide-react";

interface PageHeaderProps {
  currentPage?:
    | "map"
    | "simulator"
    | "tracker"
    | "correlations"
    | "education-tree"
    | "careers";
  leftSlot?: React.ReactNode;
  centerSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  hideMapButton?: boolean;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  currentPage = "map",
  leftSlot,
  centerSlot,
  rightSlot,
  hideMapButton = false,
}) => {
  const navItems = [
    { href: "/", icon: Map, label: "Карта дисциплин" },
    { href: "/simulator", icon: Zap, label: "Симулятор" },
    { href: "/tracker", icon: Trophy, label: "Трекер" },
    { href: "/correlations", icon: Network, label: "Корреляции" },
    { href: "/education-tree", icon: TreePine, label: "Древо обучения" },
    { href: "/careers", icon: Route, label: "Трудоустройство" },
  ];

  const filteredNavItems = hideMapButton
    ? navItems.filter((item) => item.href !== "/")
    : navItems;

  const defaultLeftSlot = (
    <Link href="/">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-center gap-3 cursor-pointer"
      >
        <img src="/logo.png" alt="Logo" width={56} height={56} />
        <span className="text-xl font-bold tracking-tight text-[#eaf0fa]">
          База знаний
        </span>
      </motion.div>
    </Link>
  );

  const defaultRightSlot = (
    <div className="flex items-center gap-2 shrink-0">
      {filteredNavItems.map(({ href, icon: Icon, label }, index) => {
        const isActive =
          (currentPage === "map" && href === "/") ||
          (currentPage === "simulator" && href === "/simulator") ||
          (currentPage === "tracker" && href === "/tracker") ||
          (currentPage === "correlations" && href === "/correlations") ||
          (currentPage === "education-tree" && href === "/education-tree") ||
          (currentPage === "careers" && href === "/careers");

        return (
          <motion.div
            key={href}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + index * 0.05 }}
          >
            <Link href={href}>
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                className={`hidden items-center cursor-pointer gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors sm:flex ${
                  isActive
                    ? "border-[#e2b54a] bg-[#13254a] text-[#f5dc9a]"
                    : "border-[#1c2f50] bg-[#0f1d36]/80 text-[#a9b8d0] hover:border-[#2b4572] hover:text-[#eaf0fa]"
                }`}
              >
                <Icon size={16} className={isActive ? "text-[#e2b54a]" : ""} />
                <span>{label}</span>
              </motion.button>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );

  return (
    <nav className="sticky top-0 z-40 bg-[#070f1d]/85 backdrop-blur-xl border-b border-[#1c2f50] h-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
        <div className="flex items-center justify-between h-full">
          <div className="flex items-center gap-4 shrink-0">
            {leftSlot ?? defaultLeftSlot}
          </div>
          {centerSlot && (
            <div className="flex-1 flex justify-center mx-4">{centerSlot}</div>
          )}
          <div className="flex items-center gap-2 shrink-0">
            {rightSlot ?? defaultRightSlot}
          </div>
        </div>
      </div>
    </nav>
  );
};
