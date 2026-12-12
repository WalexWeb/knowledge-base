"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, BarChart3, Target } from "lucide-react";
import { useKnowledgeBaseStore } from "@/src/store/knowledge-base";
import {
  ProgressBar,
  SkillChecklist,
} from "@/src/components/progress-components";
import { BadgeDisplay } from "@/src/components/badge-display";
import { PageHeader } from "@/src/components/page-header";
import { useKnowledgeTree } from "@/src/lib/knowledge-api";

export default function TrackerPage() {
  const { disciplines } = useKnowledgeTree();
  const {
    userProfile,
    toggleSkillCompletion,
    toggleDisciplineCompletion,
    unlockBadge,
  } = useKnowledgeBaseStore();
  const [showBadges, setShowBadges] = useState(false);

  // Собираем все навыки со всех дисциплин
  const allSkills = useMemo(() => {
    const skillMap = new Map();
    disciplines.forEach((d) => {
      d.skills.forEach((s) => {
        if (!skillMap.has(s.id)) {
          skillMap.set(s.id, s);
        }
      });
    });
    return Array.from(skillMap.values());
  }, [disciplines]);

  // Группируем навыки по дисциплинам и семестрам
  const skillsByDiscipline = useMemo(() => {
    return disciplines.map((d) => ({
      discipline: d,
      skills: d.skills.map((s) => ({
        ...s,
        completed: userProfile.completedSkills.includes(s.id),
      })),
    }));
  }, [disciplines, userProfile.completedSkills]);

  const completionPercentage = useMemo(() => {
    return Math.round(
      (userProfile.completedSkills.length / allSkills.length) * 100,
    );
  }, [userProfile.completedSkills, allSkills]);

  return (
    <div className="dark-theme min-h-screen">
      {/* Фоновые элементы */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-[#e2b54a]/10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 h-96 w-96 rounded-full bg-[#1b3f9a]/20 blur-3xl"></div>
      </div>

      <div className="relative z-10">
        <PageHeader currentPage="tracker" />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Заголовок */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <h1 className="mt-5 text-5xl font-bold tracking-tight sm:text-7xl">
              Трекер{" "}
              <span className="bg-linear-to-r from-[#e2b54a] via-[#f5dc9a] to-[#e2b54a] bg-clip-text text-transparent">
                навыков
              </span>
            </h1>
            <p className="mt-4 text-[#a9b8d0] text-lg max-w-2xl">
              Отслеживайте ваш прогресс в освоении компетенций
            </p>
          </motion.div>

          {/* Основная статистика */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-12">
            {/* Прогресс */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="col-span-1 rounded-3xl border border-[#1c2f50] bg-[linear-gradient(160deg,rgba(19,37,74,.75),rgba(12,24,48,.75))] p-7 md:col-span-2"
            >
              <div className="mb-4 flex items-center gap-2 text-sm font-medium text-[#a9b8d0]">
                <BarChart3 size={20} className="text-[#e2b54a]" />
                Общий прогресс
              </div>
              <div className="mb-5">
                <motion.p
                  key={completionPercentage}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="bg-linear-to-r from-[#e2b54a] via-[#f5dc9a] to-[#e2b54a] bg-clip-text text-5xl font-bold text-transparent"
                >
                  {completionPercentage}%
                </motion.p>
                <p className="mt-2 text-sm font-medium text-[#7f92b0]">
                  {userProfile.completedSkills.length} из {allSkills.length}{" "}
                  навыков освоено
                </p>
              </div>
              <ProgressBar percentage={completionPercentage} animated={true} />
            </motion.div>

            {/* Уровень */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-7"
            >
              <div className="mb-4 flex items-center gap-2 text-sm font-medium text-[#a9b8d0]">
                <Target size={20} className="text-[#6a9bff]" />
                Статус
              </div>
              <div className="text-4xl font-bold text-[#eaf0fa]">
                {completionPercentage < 30
                  ? "Новичок"
                  : completionPercentage < 60
                    ? "Ученик"
                    : completionPercentage < 80
                      ? "Мастер"
                      : "Эксперт"}
              </div>
            </motion.div>

            {/* Бейджи */}
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              whileHover={{ scale: 1.05 }}
              onClick={() => setShowBadges(!showBadges)}
              className="rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-7 text-left transition-colors hover:border-[#e2b54a]"
            >
              <p className="mb-2 flex items-center gap-2 text-sm font-medium text-[#a9b8d0]">
                <Trophy size={18} className="text-[#e2b54a]" />
                Достижения
              </p>
              <div className="text-4xl font-bold text-[#e2b54a]">
                {userProfile.badges.filter((b) => b.unlocked).length}
              </div>
              <p className="mt-2 text-xs text-[#7f92b0]">
                Нажмите для просмотра
              </p>
            </motion.button>
          </div>

          {/* Бейджи */}
          {showBadges && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12 rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-7"
            >
              <h2 className="mb-7 flex items-center gap-3 text-2xl font-bold text-[#eaf0fa]">
                <Trophy size={28} className="text-[#e2b54a]" />
                Ваши достижения
              </h2>
              <BadgeDisplay
                badges={userProfile.badges}
                onBadgeClick={unlockBadge}
                selectedDisciplines={userProfile.selectedDisciplines}
              />
            </motion.div>
          )}

          {/* Список навыков по дисциплинам */}
          <div className="space-y-6">
            {skillsByDiscipline.map((item, index) => {
              const completedCount = item.skills.filter(
                (s) => s.completed,
              ).length;
              const totalCount = item.skills.length;
              const percentage = Math.round(
                (completedCount / totalCount) * 100,
              );

              return (
                <motion.div
                  key={item.discipline.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-6 transition-colors hover:border-[#2b4572]"
                >
                  <div className="mb-5 flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-[#eaf0fa]">
                        {item.discipline.name}
                      </h3>
                      <p className="mt-2 text-sm font-medium text-[#7f92b0]">
                        Семестр {item.discipline.semester}
                      </p>
                    </div>
                    <div className="flex flex-col gap-3 items-end">
                      <div className="rounded-xl border border-[#2b4572] bg-[#13254a] px-4 py-2 text-right">
                        <motion.p
                          key={percentage}
                          initial={{ scale: 0.8 }}
                          animate={{ scale: 1 }}
                          className="text-2xl font-bold text-[#e2b54a]"
                        >
                          {percentage}%
                        </motion.p>
                        <p className="text-xs text-[#7f92b0]">
                          {completedCount}/{totalCount}
                        </p>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() =>
                          toggleDisciplineCompletion(
                            item.skills.map((s) => s.id),
                          )
                        }
                        className={`rounded-xl border px-4 py-2 text-sm font-medium transition-all ${
                          percentage === 100
                            ? "border-[#e2b54a] bg-[#e2b54a] text-[#1a1406]"
                            : "border-[#2b4572] bg-[#0c1830] text-[#eaf0fa] hover:border-[#e2b54a]"
                        }`}
                      >
                        {percentage === 100 ? "✓ Отмечено" : "Отметить все"}
                      </motion.button>
                    </div>
                  </div>

                  {/* Прогресс */}
                  <div className="mb-5 h-2.5 overflow-hidden rounded-full bg-[#0c1830]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="h-full bg-linear-to-r from-[#e2b54a] to-[#f5dc9a]"
                    ></motion.div>
                  </div>

                  {/* Навыки */}
                  <SkillChecklist
                    skills={item.skills.map((s) => ({
                      id: s.id,
                      name: s.name,
                      completed: s.completed,
                    }))}
                    onSkillToggle={(skillId) => toggleSkillCompletion(skillId)}
                  />
                </motion.div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}
