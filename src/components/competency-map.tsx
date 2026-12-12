"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowUpRight,
  Map as MapIcon,
  Lightbulb,
  X,
  GraduationCap,
} from "lucide-react";
import { Discipline } from "../types";
import { DisciplineCard } from "./discipline-card";

interface CompetencyMapProps {
  disciplines: Discipline[];
  selectedDisciplineIds: string[];
  onSelectDiscipline: (id: string, isMultiple: boolean) => void;
  onSkillClick?: (skillId: string) => void;
  onClearSelection?: () => void;
  specializationName?: string;
}

export const CompetencyMap: React.FC<CompetencyMapProps> = ({
  disciplines,
  selectedDisciplineIds,
  onSelectDiscipline,
  onClearSelection,
  specializationName,
}) => {
  const disciplinesBySemester = useMemo(() => {
    const grouped = new Map<number, Discipline[]>();
    disciplines.forEach((d) => {
      if (!grouped.has(d.semester)) grouped.set(d.semester, []);
      grouped.get(d.semester)!.push(d);
    });
    return Array.from(grouped.entries()).sort((a, b) => a[0] - b[0]);
  }, [disciplines]);

  return (
    <div className="w-full text-[#eaf0fa]">
      <div className="flex items-end justify-between mb-6 flex-wrap gap-4">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <MapIcon size={32} className="text-[#e2b54a]" />
          <div>
            <span className="block text-xs text-[#7f92b0]">
              Специализация → дисциплины
            </span>
            <h1 className="mt-1 text-4xl font-bold">Карта дисциплин</h1>
          </div>
        </motion.div>
        {selectedDisciplineIds.length > 0 && (
          <motion.button
            onClick={onClearSelection}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[#5a2d38] bg-[#3a1720] text-[#f3a7b1] font-medium transition-all"
          >
            <X size={18} /> Очистить ({selectedDisciplineIds.length})
          </motion.button>
        )}
      </div>

      {/* Совет */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 p-4 rounded-2xl border border-[#1c2f50] bg-[#0f1d36]/80 text-[#a9b8d0] text-sm flex items-center gap-3"
      >
        <Lightbulb size={18} className="text-[#e2b54a]" />
        <span>Выберите дисциплины для сравнения.</span>
      </motion.div>

      {/* Название специализации – новый блок с дизайном */}
      {specializationName && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-3xl border border-[#1c2f50] bg-[linear-gradient(160deg,rgba(19,37,74,.75),rgba(12,24,48,.75))] px-5 py-5"
        >
          <div className="flex items-center gap-3">
            <GraduationCap size={24} className="text-[#e2b54a]" />
            <div>
              <span className="block text-xs text-[#7f92b0]">
                Выбранная специализация
              </span>
              <span className="block text-lg font-semibold">
                {specializationName}
              </span>
            </div>
          </div>
          <Link
            href="/careers#routes"
            className="inline-flex items-center gap-2 rounded-xl border border-[#e2b54a]/50 bg-[#e2b54a]/10 px-4 py-2.5 text-sm font-semibold text-[#f5dc9a] transition hover:bg-[#e2b54a]/20"
          >
            Куда ведёт эта специализация
            <ArrowUpRight size={16} />
          </Link>
        </motion.div>
      )}

      {/* Семестры */}
      <div className="space-y-12">
        {disciplinesBySemester.map(([semester, sems], idx) => (
          <motion.div
            key={semester}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <div className="mb-5 flex items-center gap-4">
              <div className="flex-1 h-px bg-linear-to-r from-transparent via-[#2b4572] to-transparent" />
              <h2 className="rounded-full border border-[#2b4572] bg-[#0f1d36] px-4 py-2 text-xl font-bold text-[#eaf0fa]">
                Семестр {semester}
              </h2>
              <div className="flex-1 h-px bg-linear-to-l from-transparent via-[#2b4572] to-transparent" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sems.map((discipline) => (
                <DisciplineCard
                  key={discipline.id}
                  discipline={discipline}
                  isSelected={selectedDisciplineIds.includes(discipline.id)}
                  onSelect={onSelectDiscipline}
                />
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
