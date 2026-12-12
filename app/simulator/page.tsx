"use client";

import { motion } from "framer-motion";
import { Zap, BookOpen } from "lucide-react";
import { useKnowledgeBaseStore } from "@/src/store/knowledge-base";
import { SimulatorPanel } from "@/src/components/simulator-panel";
import { PageHeader } from "@/src/components/page-header";
import { useKnowledgeTree } from "@/src/lib/knowledge-api";

export default function SimulatorPage() {
  const { selectedDisciplines, selectDiscipline } = useKnowledgeBaseStore();
  const { disciplines } = useKnowledgeTree();

  const handleSelectDiscipline = (id: string) => {
    selectDiscipline(id, true);
  };

  return (
    <div className="dark-theme min-h-screen">
      {/* Фоновые элементы */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-[#e2b54a]/10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 h-96 w-96 rounded-full bg-[#1b3f9a]/20 blur-3xl"></div>
      </div>

      <div className="relative z-10">
        <PageHeader currentPage="simulator" />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Заголовок */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >

            <h1 className="mt-5 text-5xl font-bold tracking-tight sm:text-7xl">
              Симулятор{" "}
              <span className="bg-linear-to-r from-[#e2b54a] via-[#f5dc9a] to-[#e2b54a] bg-clip-text text-transparent">
                обучения
              </span>
            </h1>
            <p className="mt-4 text-[#a9b8d0] text-lg max-w-2xl">
              Выберите дисциплины и посмотрите, какие навыки вы получите
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Левая панель - Список дисциплин */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-1 space-y-4"
            >
              <div className="rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-6">
                <h3 className="mb-5 flex items-center gap-2 text-lg font-bold text-[#eaf0fa]">
                  <BookOpen size={20} /> Все дисциплины
                </h3>
                <div className="space-y-2 max-h-[calc(100vh-300px)] overflow-y-auto">
                  {disciplines.map((discipline) => (
                    <motion.button
                      key={discipline.id}
                      layout
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSelectDiscipline(discipline.id)}
                      className={`
                        w-full text-left p-4 rounded-xl transition-all font-medium text-sm border-2
                        ${
                          selectedDisciplines.includes(discipline.id)
                            ? "border-[#e2b54a] bg-[#13254a] text-[#f5dc9a]"
                            : "border-[#1c2f50] bg-[#0c1830] text-[#a9b8d0] hover:border-[#2b4572]"
                        }
                      `}
                    >
                      <p>{discipline.name}</p>
                      <p
                        className={`text-xs mt-1.5 font-semibold ${
                          selectedDisciplines.includes(discipline.id)
                            ? "text-[#e2b54a]"
                            : "text-[#7f92b0]"
                        }`}
                      >
                        Сем. {discipline.semester} • {discipline.skills.length}{" "}
                        навыков
                      </p>
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Правая панель - Симулятор */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-3"
            >
              <SimulatorPanel
                allDisciplines={disciplines}
                selectedDisciplines={selectedDisciplines}
                onSelectDiscipline={handleSelectDiscipline}
              />
            </motion.div>
          </div>

          {/* Подсказка */}
          {selectedDisciplines.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-8 rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-6 text-center"
            >
              <p className="text-[#a9b8d0]">
                Нажмите на дисциплину слева или используйте быстрый выбор на
                главной странице
              </p>
            </motion.div>
          )}
        </main>
      </div>
    </div>
  );
}
