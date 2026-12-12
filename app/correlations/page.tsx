"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { GitBranch, ArrowRight } from "lucide-react";
import { CorrelationMap } from "@/src/components/correlation-map";
import { PageHeader } from "@/src/components/page-header";
import { useKnowledgeTree } from "@/src/lib/knowledge-api";

export default function CorrelationsPage() {
  const { disciplines, loading, error } = useKnowledgeTree();
  return (
    <div className="dark-theme min-h-screen">
      {/* Фоновые элементы */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-[#e2b54a]/10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 h-96 w-96 rounded-full bg-[#1b3f9a]/20 blur-3xl"></div>
      </div>

      <div className="relative z-10">
        <PageHeader currentPage="correlations" />

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          {/* Заголовок */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
              Корреляция{" "}
              <span className="bg-linear-to-r from-[#e2b54a] via-[#f5dc9a] to-[#e2b54a] bg-clip-text text-transparent">
                дисциплин
              </span>
            </h1>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#a9b8d0]">
              Сравнивайте дисциплины по общим компетенциям, находите повторы и
              анализируйте, как одинаковые компетенции раскрываются на разных
              уровнях обучения.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mb-6"
          >
            <Link href="/correlations/curriculum-chain">
              <motion.div
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.995 }}
                className="group cursor-pointer rounded-2xl border border-[#1c2f50] bg-[linear-gradient(160deg,rgba(19,37,74,.75),rgba(12,24,48,.75))] px-4 py-3 transition-colors hover:border-[#e2b54a]/60 sm:px-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="shrink-0 rounded-xl border border-[#e2b54a]/40 bg-[#e2b54a]/10 p-2.5 text-[#e2b54a]">
                      <GitBranch size={20} />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-[#eaf0fa] sm:text-base">
                        Цепочка дисциплин К1–К4
                      </h2>
                      <p className="mt-0.5 max-w-xl text-xs text-[#a9b8d0]">
                        Логические связи между базовыми предметами, фильтры по
                        категориям и семестрам
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border bg-[#e2b54a] px-3 py-2 text-xs font-semibold text-blue-950 transition-colors  sm:self-center">
                    Открыть
                    <ArrowRight
                      size={14}
                      className="group-hover:translate-x-0.5 transition-transform"
                    />
                  </span>
                </div>
              </motion.div>
            </Link>
          </motion.div>

          {/* Основной контент */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <CorrelationMap
              disciplines={disciplines}
              loading={loading}
              error={error}
            />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
