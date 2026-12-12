"use client";

import { useState, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import {
  Map,
  BarChart3,
  ArrowRight,
  BookOpen,
  Zap,
  Trophy,
  Network,
  GraduationCap,
  ArrowLeft,
  TreePine,
  Route,
} from "lucide-react";
import { useKnowledgeBaseStore } from "@/src/store/knowledge-base";
import { Tabs, TabsContent } from "@/src/components/ui/tabs";
import { CompetencyMap } from "@/src/components/competency-map";
import { ComparisonPanel } from "@/src/components/comparison-panel";
import { PageHeader } from "@/src/components/page-header";
import { competencyToSkills, useKnowledgeTree } from "@/src/lib/knowledge-api";
import type { Discipline } from "@/src/types";

const PLACEHOLDER_VALUES = new Set(["", "-", "_", "—"]);

function isMeaningfulText(text: string | undefined): boolean {
  return !PLACEHOLDER_VALUES.has((text ?? "").trim());
}

function buildSpecializationDisciplines(
  directions: ReturnType<typeof useKnowledgeTree>["directions"],
  selectedSpecializationId: string | null,
): Discipline[] {
  if (!selectedSpecializationId) return [];
  for (const direction of directions) {
    for (const spec of direction.specializations ?? []) {
      if (spec.id !== selectedSpecializationId) continue;
      return (spec.semesters ?? []).flatMap((semester) =>
        (semester.disciplines ?? []).map((disc) => {
          const competencySource = (disc.competencies ?? []).filter((comp) =>
            [
              comp.description,
              comp.knowledge,
              comp.skills,
              comp.ownership,
            ].some(isMeaningfulText),
          );
          const firstMeaningfulDescription = competencySource
            .flatMap((comp) => [
              comp.description,
              comp.knowledge,
              comp.skills,
              comp.ownership,
            ])
            .find(isMeaningfulText);

          return {
            id: disc.id,
            name: disc.name,
            semester: semester.number,
            directionName: direction.name,
            specializationName: spec.name,
            skills: competencySource.flatMap(competencyToSkills),
            description:
              (isMeaningfulText(disc.description) ? disc.description : "") ||
              (firstMeaningfulDescription ?? "").slice(0, 120),
          };
        }),
      );
    }
  }
  return [];
}

export default function Home() {
  const { directions } = useKnowledgeTree();
  const {
    selectedDisciplines,
    selectDiscipline,
    clearSelectedDisciplines,
    setActiveDiscipline,
  } = useKnowledgeBaseStore();

  const [activeTab, setActiveTab] = useState("map");
  const [focusedSkillId, setFocusedSkillId] = useState<string | null>(null);
  const [selectedSpecializationId, setSelectedSpecializationId] = useState<
    string | null
  >(null);

  // Список всех специализаций
  const specializations = useMemo(() => {
    return directions.flatMap((direction) =>
      (direction.specializations ?? []).map((spec) => ({
        id: spec.id,
        name: spec.name,
      })),
    );
  }, [directions]);

  // Текущая выбранная специализация (объект)
  const currentSpecialization = useMemo(() => {
    if (!selectedSpecializationId) return null;
    return specializations.find((s) => s.id === selectedSpecializationId);
  }, [specializations, selectedSpecializationId]);

  // Дисциплины выбранной специализации
  const disciplines = useMemo(
    () => buildSpecializationDisciplines(directions, selectedSpecializationId),
    [directions, selectedSpecializationId],
  );

  // Фильтрация по выбранному навыку
  const filteredDisciplines = useMemo(() => {
    if (!focusedSkillId) return disciplines;
    return disciplines.filter((d) =>
      d.skills.some((s) => s.id === focusedSkillId),
    );
  }, [disciplines, focusedSkillId]);

  const selectedDisciplinesData = useMemo(() => {
    return disciplines.filter((d) => selectedDisciplines.includes(d.id));
  }, [disciplines, selectedDisciplines]);

  const handleSelectSpecialization = (id: string) => {
    setSelectedSpecializationId(id);
    clearSelectedDisciplines();
    setFocusedSkillId(null);
    setActiveTab("map");
  };

  const handleBackToSpecializations = () => {
    setSelectedSpecializationId(null);
    clearSelectedDisciplines();
    setFocusedSkillId(null);
    setActiveTab("map");
  };

  const mapButton = (
    <div className="flex items-center gap-2">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setActiveTab("map")}
        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-all ${
          activeTab === "map"
            ? "border-[#e2b54a] bg-[#13254a] text-[#f5dc9a]"
            : "border-[#1c2f50] bg-[#0f1d36] text-[#a9b8d0] hover:border-[#2b4572]"
        }`}
      >
        <Map size={16} />
        <span className="hidden sm:inline">Карта дисциплин</span>
        <span className="sm:hidden">Карта</span>
      </motion.button>
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-[#070f1d] text-[#eaf0fa]">
      <div className="pointer-events-none fixed inset-0 opacity-30" aria-hidden>
        <div className="absolute -left-48 -top-40 h-128 w-lg rounded-full bg-[#7a5a12] blur-[100px]" />
        <div className="absolute -bottom-48 -right-40 h-136 w-136 rounded-full bg-[#1b3f9a] blur-[110px]" />
      </div>

      <PageHeader
        currentPage="map"
        hideMapButton={!!selectedSpecializationId}
        leftSlot={
          selectedSpecializationId && (
            <motion.button
              onClick={handleBackToSpecializations}
              whileHover={{ scale: 1.05, backgroundColor: "rgba(0,0,0,0.05)" }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 rounded-xl border border-[#1c2f50] bg-[#0f1d36] px-3 py-1.5 text-sm font-medium text-[#a9b8d0] transition-all hover:border-[#2b4572] hover:text-[#eaf0fa]"
            >
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">Все специализации</span>
              <span className="sm:hidden">Назад</span>
            </motion.button>
          )
        }
        centerSlot={selectedSpecializationId ? mapButton : undefined}
      />

      <AnimatePresence initial={false}>
        {selectedSpecializationId &&
          activeTab === "map" &&
          selectedDisciplines.length > 0 && (
            <motion.div
              key="sticky-compare-selected-disciplines"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="sticky top-16 z-30 mx-auto max-w-7xl px-4 pt-3 sm:px-6 lg:px-8"
            >
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setActiveTab("comparison")}
                className="group flex w-full cursor-pointer items-center justify-between gap-5 rounded-3xl border border-[#e2b54a]/50 bg-[linear-gradient(110deg,rgba(226,181,74,.24),rgba(19,37,74,.88)_70%,rgba(12,24,48,.42))] p-5 text-left shadow-[0_12px_36px_rgba(0,0,0,.16)] transition-colors hover:border-[#e2b54a]/90 sm:p-4"
              >
                <span className="flex min-w-0 items-center gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#e2b54a]/40 bg-[#e2b54a]/10 text-[#f5dc9a]">
                    <BarChart3 size={22} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-base font-semibold text-[#eaf0fa] sm:text-lg">
                      Сравнить выбранные дисциплины
                    </span>
                    <span className="mt-1 block text-sm text-[#a9b8d0]">
                      Посмотрите, какие компетенции и навыки они формируют.
                    </span>
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-3">
                  <span className="hidden rounded-full border border-[#e2b54a]/30 bg-[#070f1d]/40 px-3 py-1 text-sm font-medium text-[#f5dc9a] sm:inline-flex">
                    {selectedDisciplines.length} выбрано
                  </span>
                  <ArrowRight
                    size={20}
                    className="text-[#f5dc9a] transition-transform group-hover:translate-x-1"
                  />
                </span>
              </motion.button>
            </motion.div>
          )}
      </AnimatePresence>

      {/* Основной контент */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!selectedSpecializationId ? (
          // Экран выбора специализации
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="mb-12 max-w-3xl">
              <h1 className="mt-6 text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl">
                Выберите{" "}
                <span className="bg-linear-to-r from-[#e2b54a] via-[#f5dc9a] to-[#e2b54a] bg-clip-text text-transparent">
                  специализацию
                </span>
              </h1>
              <p className="mt-5 max-w-2xl text-lg text-[#a9b8d0]">
                Выберите направление подготовки
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {specializations.map((spec, index) => (
                <motion.div
                  key={spec.id}
                  whileHover={{ y: -4, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSelectSpecialization(spec.id)}
                  className="group cursor-pointer rounded-3xl border border-[#1c2f50] bg-[linear-gradient(160deg,rgba(19,37,74,.72),rgba(12,24,48,.72))] p-6 backdrop-blur-sm transition-all hover:border-[#2b4572] hover:shadow-[0_20px_50px_rgba(0,0,0,.25)]"
                >
                  <div className="flex items-start gap-4">
                    <div className="min-w-0 flex-1">
                      <GraduationCap
                        size={20}
                        className="mb-3 text-[#e2b54a]"
                      />
                      <h3 className="text-xl font-bold leading-tight text-[#eaf0fa]">
                        {spec.name}
                      </h3>
                      <p className="mt-3 text-sm text-[#7f92b0]">
                        Открыть дисциплины специализации →
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : (
          // Карта дисциплин выбранной специализации
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsContent value="map" className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <CompetencyMap
                  disciplines={filteredDisciplines}
                  selectedDisciplineIds={selectedDisciplines}
                  onSelectDiscipline={(id, isMultiple) => {
                    selectDiscipline(id, isMultiple);
                    if (!isMultiple) setActiveDiscipline(id);
                  }}
                  onSkillClick={setFocusedSkillId}
                  onClearSelection={clearSelectedDisciplines}
                  specializationName={currentSpecialization?.name}
                />
              </motion.div>

              {focusedSkillId && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-between rounded-2xl border border-[#e2b54a]/40 bg-[#13254a] p-5"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-2 rounded-full bg-[#e2b54a]" />
                    <p className="text-sm font-medium text-[#eaf0fa]">
                      Показаны дисциплины с выбранным навыком
                    </p>
                  </div>
                  <button
                    onClick={() => setFocusedSkillId(null)}
                    className="rounded-xl border border-[#2b4572] bg-[#0f1d36] px-4 py-2 text-sm font-medium text-[#a9b8d0] transition-colors hover:text-[#eaf0fa]"
                  >
                    Очистить фильтр
                  </button>
                </motion.div>
              )}
            </TabsContent>

            <TabsContent value="comparison" className="space-y-6">
              {selectedDisciplinesData.length > 0 ? (
                <ComparisonPanel
                  selectedDisciplines={selectedDisciplinesData}
                  onClear={clearSelectedDisciplines}
                  onSkillClick={(skillId) => {
                    setFocusedSkillId(skillId);
                    setActiveTab("map");
                  }}
                />
              ) : (
                <div className="rounded-3xl border border-[#1c2f50] bg-[#0f1d36] py-20 text-center">
                  <BookOpen className="mx-auto mb-4 h-16 w-16 text-[#7f92b0]" />
                  <p className="mb-2 text-[#eaf0fa]">
                    Выберите дисциплины для сравнения
                  </p>
                  <p className="text-sm text-[#7f92b0]">
                    Вернитесь на вкладку «Карта дисциплин» и выберите дисциплины
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}
      </main>

      <section className="relative z-10 mx-auto mb-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          {[
            {
              href: "/simulator",
              icon: Zap,
              title: "Симулятор обучения",
              text: "Соберите набор дисциплин и посмотрите, какие навыки из него складываются.",
              accent: "#6a9bff",
            },
            {
              href: "/tracker",
              icon: Trophy,
              title: "Трекер навыков",
              text: "Отмечайте освоенные компетенции и смотрите, как растёт прогресс.",
              accent: "#3cc4cf",
            },
            {
              href: "/correlations",
              icon: Network,
              title: "Корреляция дисциплин",
              text: "Найдите курсы, которые опираются на одни и те же компетенции.",
              accent: "#a78bfa",
            },
            {
              href: "/education-tree",
              icon: TreePine,
              title: "Древо обучения",
              text: "Пройдите специализацию по семестрам и дисциплинам на одной схеме.",
              accent: "#e2b54a",
            },
            {
              href: "/careers",
              icon: Route,
              title: "Трудоустройство выпускника",
              text: "Узнайте, в какие подразделения может прийти выпускник каждой специализации.",
              accent: "#f0716a",
            },
          ].map(({ href, icon: Icon, title, text, accent }) => (
            <Link key={href} href={href}>
              <motion.div
                whileHover={{ y: -4 }}
                className="group h-full rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-6 transition-colors hover:border-[#2b4572]"
              >
                <div className="mb-4 flex items-center gap-3">
                  <span
                    className="grid h-11 w-11 place-items-center rounded-2xl border"
                    style={{
                      borderColor: accent,
                      background: `${accent}18`,
                      color: accent,
                    }}
                  >
                    <Icon size={20} />
                  </span>
                  <h3 className="text-xl font-bold text-[#eaf0fa]">{title}</h3>
                </div>
                <p className="text-sm text-[#a9b8d0]">{text}</p>
                <span className="mt-5 inline-flex text-sm font-medium text-[#f5dc9a]">
                  Открыть →
                </span>
              </motion.div>
            </Link>
          ))}
        </motion.div>
      </section>

      <footer className="relative z-10 mt-20 border-t border-[#1c2f50] bg-[#070f1d]/80">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-8 grid grid-cols-1 gap-8 md:grid-cols-4">
            <div>
              <h4 className="mb-4 font-semibold text-[#eaf0fa]">
                Типы компетенций
              </h4>
              <ul className="space-y-2 text-sm text-[#a9b8d0]">
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#6a9bff] shadow-[0_0_10px_#6a9bff]" />
                  УК — универсальные
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#a78bfa] shadow-[0_0_10px_#a78bfa]" />
                  ПК — профессиональные
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#3cc4cf] shadow-[0_0_10px_#3cc4cf]" />
                  ОПК — общепрофессиональные
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 font-semibold text-[#eaf0fa]">О проекте</h4>
              <p className="text-sm text-[#a9b8d0]">
                Карта знаний и навыков для подготовки специалистов в области
                информационной безопасности.
              </p>
            </div>
            <div>
              <h4 className="mb-4 font-semibold text-[#eaf0fa]">Навигация</h4>
              <ul className="space-y-2 text-sm">
                {[
                  ["/education-tree", "Древо обучения"],
                  ["/simulator", "Симулятор обучения"],
                  ["/tracker", "Трекер навыков"],
                  ["/correlations", "Корреляция дисциплин"],
                  ["/careers", "Маршруты специализаций"],
                ].map(([href, label]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-[#a9b8d0] transition-colors hover:text-[#f5dc9a]"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="mb-4 font-semibold text-[#eaf0fa]">Статистика</h4>
              <ul className="space-y-2 text-sm text-[#a9b8d0]">
                <li>Дисциплин: {disciplines.length}</li>
                <li>
                  Всего навыков:{" "}
                  {
                    new Set(
                      disciplines.flatMap((d) => d.skills.map((s) => s.id)),
                    ).size
                  }
                </li>
                <li>
                  Семестров: {new Set(disciplines.map((d) => d.semester)).size}
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-[#1c2f50] pt-6 text-center">
            <p className="text-sm text-[#7f92b0]">
              Проект разработан курсантами Института информационных технологий и
              телекоммуникаций в органах внутренних дел <br /> Московского
              университета МВД России имени В.Я. Кикотя
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
