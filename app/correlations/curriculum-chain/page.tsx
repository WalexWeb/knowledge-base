"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { GitBranch, ArrowLeft } from "lucide-react";
import { PageHeader } from "@/src/components/page-header";
import { CurriculumChainPanel } from "@/src/components/curriculum-chain-panel";

export default function CurriculumChainPage() {
  return (
    <div className="dark-theme min-h-screen">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-[#e2b54a]/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-96 w-96 rounded-full bg-[#1b3f9a]/20 blur-3xl" />
      </div>

      <div className="relative z-10">
        <PageHeader currentPage="correlations" />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Link
            href="/correlations"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#a9b8d0] hover:text-[#e2b54a] transition-colors mb-8"
          >
            <ArrowLeft size={16} />
            Назад к корреляциям
          </Link>

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10"
          >
            <h1 className="text-4xl sm:text-5xl font-bold mb-3 flex items-center gap-3">
              <div className="p-2.5 rounded-xl border border-[#2b4572] bg-[#13254a]">
                <GitBranch size={36} className="text-[#e2b54a]" />
              </div>
              <span>
                Цепочка{" "}
                <span className="bg-linear-to-r from-[#e2b54a] via-[#f5dc9a] to-[#e2b54a] bg-clip-text text-transparent">
                  дисциплин
                </span>
              </span>
            </h1>
            <p className="max-w-3xl text-lg text-[#a9b8d0]">
              Логическая последовательность базовых дисциплин по категориям
              К1–К4. Сравните учебный план по семестрам и найдите нарушения
              порядка изучения.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <CurriculumChainPanel />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
