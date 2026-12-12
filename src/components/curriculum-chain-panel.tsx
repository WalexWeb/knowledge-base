"use client";

import { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ReactFlow,
  Background,
  MarkerType,
  ConnectionLineType,
  useEdgesState,
  useNodesState,
  type Node,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Layers, Calendar, ArrowDown, AlertTriangle, Info } from "lucide-react";
import {
  CURRICULUM_SUBJECTS,
  CATEGORY_META,
  CATEGORY_ORDER,
  getSequenceViolations,
  getViolatedPrerequisites,
  getSubjectById,
  getSemesters,
  type CurriculumCategory,
  type CurriculumSubject,
} from "@/src/data/curriculum-chain";
import CurriculumCategoryNode from "@/src/components/nodes/CurriculumCategoryNode";
import CurriculumSubjectNode from "@/src/components/nodes/CurriculumSubjectNode";

const nodeTypes = {
  curriculumCategory: CurriculumCategoryNode,
  curriculumSubject: CurriculumSubjectNode,
};

type ViewMode = "categories" | "semesters" | "trajectory";

const CATEGORY_STYLES: Record<
  CurriculumCategory,
  { border: string; bg: string; badge: string; glow: string }
> = {
  K1: {
    border: "border-[#6a9bff]/40",
    bg: "bg-[#6a9bff]/10",
    badge: "bg-[#6a9bff]/15 text-[#6a9bff]",
    glow: "shadow-[#6a9bff]/10",
  },
  K2: {
    border: "border-[#a78bfa]/40",
    bg: "bg-[#a78bfa]/10",
    badge: "bg-[#a78bfa]/15 text-[#a78bfa]",
    glow: "shadow-[#a78bfa]/10",
  },
  K3: {
    border: "border-[#3cc4cf]/40",
    bg: "bg-[#3cc4cf]/10",
    badge: "bg-[#3cc4cf]/15 text-[#3cc4cf]",
    glow: "shadow-[#3cc4cf]/10",
  },
  K4: {
    border: "border-[#e2b54a]/40",
    bg: "bg-[#e2b54a]/10",
    badge: "bg-[#e2b54a]/15 text-[#e2b54a]",
    glow: "shadow-[#e2b54a]/10",
  },
};

function SubjectCard({
  subject,
  showViolations,
  showPrerequisites,
  compact = false,
}: {
  subject: CurriculumSubject;
  showViolations: boolean;
  showPrerequisites: boolean;
  compact?: boolean;
}) {
  const style = CATEGORY_STYLES[subject.category];
  const violatedPrereqs = showViolations
    ? getViolatedPrerequisites(subject)
    : [];
  const isViolation = violatedPrereqs.length > 0;

  const allPrereqs = subject.prerequisiteIds
    .map((id) => getSubjectById(id))
    .filter(Boolean) as CurriculumSubject[];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl border-2 transition-all ${
        isViolation
          ? "border-[#f0716a]/70 bg-[#f0716a]/10 shadow-lg shadow-[#f0716a]/20"
          : `${style.border} ${style.bg} shadow-md ${style.glow}`
      } ${compact ? "p-3" : "p-4"}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <span
          className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${
            isViolation ? "bg-[#f0716a]/20 text-[#f0716a]" : style.badge
          }`}
        >
          {CATEGORY_META[subject.category].label}
        </span>
        <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#7f92b0]">
          <Calendar size={14} />
          {subject.semester} сем.
        </span>
      </div>

      <h4
        className={`font-semibold leading-snug ${
          compact ? "text-base" : "text-lg"
        } ${isViolation ? "text-[#f0716a]" : "text-[#eaf0fa]"}`}
      >
        {subject.name}
      </h4>

      {isViolation && (
        <div className="mt-3 space-y-2">
          {violatedPrereqs.map((p) => (
            <div
              key={p.id}
              className="flex items-start gap-2 rounded-lg bg-[#f0716a]/10 p-2.5 text-sm font-medium text-[#f0716a]"
            >
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <span>
                Сначала требуется изучить <br />
                <strong className="font-bold text-[#f5c2be]">
                  {p.name} <br />({p.semester} сем.)
                </strong>
              </span>
            </div>
          ))}
        </div>
      )}

      {showPrerequisites && allPrereqs.length > 0 && !isViolation && (
        <div className="mt-3 border-t border-[#1c2f50] pt-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-wide text-[#7f92b0]">
            Логически продолжает
          </p>
          <div className="flex flex-wrap gap-1.5">
            {allPrereqs.map((p) => (
              <span
                key={p.id}
                className="rounded-md border border-[#2b4572] bg-[#13254a] px-2 py-0.5 text-xs text-[#a9b8d0]"
              >
                {p.shortName}
              </span>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

function CategoriesView({ subjects }: { subjects: CurriculumSubject[] }) {
  const grouped = useMemo(() => {
    const map: Record<CurriculumCategory, CurriculumSubject[]> = {
      K1: [],
      K2: [],
      K3: [],
      K4: [],
    };
    for (const s of subjects) map[s.category].push(s);
    return map;
  }, [subjects]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
      {CATEGORY_ORDER.map((cat) => (
        <div key={cat} className="space-y-3">
          <div className="sticky top-20 z-10 pb-2">
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg ${CATEGORY_STYLES[cat].badge}`}
            >
              <Layers size={14} />
              <span className="font-bold">{CATEGORY_META[cat].label}</span>
            </div>
          </div>
          <div className="space-y-3">
            {grouped[cat].map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                showViolations={false}
                showPrerequisites={false}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function SemestersView({ subjects }: { subjects: CurriculumSubject[] }) {
  const semesters = getSemesters(subjects);
  const violations = useMemo(() => getSequenceViolations(subjects), [subjects]);

  const bySemester = useMemo(() => {
    const map = new Map<number, CurriculumSubject[]>();
    for (const sem of semesters) map.set(sem, []);
    for (const s of subjects) {
      map.get(s.semester)?.push(s);
    }
    return map;
  }, [subjects, semesters]);

  return (
    <div className="space-y-6">
      {violations.size > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#f0716a]/40 bg-[#f0716a]/10 p-4">
          <AlertTriangle size={20} className="mt-0.5 shrink-0 text-[#f0716a]" />
          <div>
            <p className="text-base font-semibold text-[#f0716a]">
              Обнаружено {violations.size}{" "}
              {violations.size === 1
                ? "нарушение"
                : violations.size < 5
                  ? "нарушения"
                  : "нарушений"}{" "}
              последовательности
            </p>
            <p className="mt-1 text-sm text-[#f5c2be]">
              На карточке указано, какой предмет нужно изучить раньше
            </p>
          </div>
        </div>
      )}

      {semesters.map((sem) => (
        <div key={sem}>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e2b54a]/40 bg-[#e2b54a]/10 font-bold text-[#e2b54a]">
              {sem}
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#eaf0fa]">
                {sem} семестр
              </h3>
              <p className="text-sm text-[#7f92b0]">
                {bySemester.get(sem)?.length ?? 0} дисциплин
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {bySemester.get(sem)?.map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                showViolations
                showPrerequisites={false}
                compact
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function barycenter(
  subject: CurriculumSubject,
  previousIndex: Map<string, number>,
) {
  const ranks = subject.prerequisiteIds
    .map((id) => previousIndex.get(id))
    .filter((rank): rank is number => rank !== undefined);

  if (ranks.length === 0) return Number.POSITIVE_INFINITY;
  return ranks.reduce((sum, rank) => sum + rank, 0) / ranks.length;
}

/** Порядок в колонке совпадает с порядком предшественников — рёбра между категориями не пересекаются. */
function subjectsByCategoryForTrajectory(subjects: CurriculumSubject[]) {
  const grouped = new Map<CurriculumCategory, CurriculumSubject[]>();
  for (const cat of CATEGORY_ORDER) grouped.set(cat, []);
  for (const subject of subjects) grouped.get(subject.category)?.push(subject);

  const ordered = new Map<CurriculumCategory, CurriculumSubject[]>();
  let previousIndex = new Map<string, number>();

  for (const cat of CATEGORY_ORDER) {
    const catSubjects = [...(grouped.get(cat) ?? [])].sort((a, b) => {
      const byPrereq =
        barycenter(a, previousIndex) - barycenter(b, previousIndex);
      if (byPrereq !== 0) return byPrereq;
      return a.semester - b.semester || a.name.localeCompare(b.name, "ru");
    });

    ordered.set(cat, catSubjects);
    previousIndex = new Map(
      catSubjects.map((subject, index) => [subject.id, index]),
    );
  }

  return ordered;
}

function TrajectoryView({ subjects }: { subjects: CurriculumSubject[] }) {
  const graph = useMemo(() => {
    const START_X = 80;
    const SUBJECT_START_Y = 280;
    const CATEGORY_SPACING_X = 700;
    const SUBJECT_SPACING_Y = 350;

    const nodes: Node[] = [];
    const edges: Edge[] = [];
    const orderedByCategory = subjectsByCategoryForTrajectory(subjects);

    CATEGORY_ORDER.forEach((cat, catIndex) => {
      const categoryX = START_X + catIndex * CATEGORY_SPACING_X;
      const catSubjects = orderedByCategory.get(cat) ?? [];

      let previousSubjectId: string | null = null;

      catSubjects.forEach((subject, idx) => {
        nodes.push({
          id: subject.id,
          type: "curriculumSubject",
          draggable: false,
          position: {
            x: categoryX,
            y: SUBJECT_START_Y + idx * SUBJECT_SPACING_Y,
          },
          data: { ...subject },
        });

        if (previousSubjectId) {
          edges.push({
            id: `edge-chain-${previousSubjectId}-${subject.id}`,
            source: previousSubjectId,
            sourceHandle: "bottom",
            target: subject.id,
            targetHandle: "top",
            type: "smoothstep",
            markerEnd: { type: MarkerType.ArrowClosed },
            style: { stroke: "#2b4572", strokeWidth: 1.5, opacity: 0.85 },
          });
        }
        previousSubjectId = subject.id;
      });
    });

    const sourceLane = new Map<string, number>();
    const prereqPairs: { source: string; target: string }[] = [];
    for (const subject of subjects) {
      for (const prereqId of subject.prerequisiteIds) {
        prereqPairs.push({ source: prereqId, target: subject.id });
      }
    }

    const nodeRank = new Map(nodes.map((node, index) => [node.id, index]));
    prereqPairs.sort(
      (a, b) =>
        (nodeRank.get(a.source) ?? 0) - (nodeRank.get(b.source) ?? 0) ||
        (nodeRank.get(a.target) ?? 0) - (nodeRank.get(b.target) ?? 0),
    );

    for (const { source, target } of prereqPairs) {
      const lane = sourceLane.get(source) ?? 0;
      sourceLane.set(source, lane + 1);

      edges.push({
        id: `edge-prereq-${source}-${target}`,
        source,
        sourceHandle: "right",
        target,
        targetHandle: "left",
        type: "smoothstep",
        markerEnd: { type: MarkerType.ArrowClosed },
        style: { stroke: "#6a9bff", strokeWidth: 2.5 },
      });
    }

    return { nodes, edges };
  }, [subjects]);

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  useEffect(() => {
    setNodes(graph.nodes);
    setEdges(graph.edges);
  }, [graph, setNodes, setEdges]);

  return (
    <div className="overflow-hidden rounded-3xl border border-[#1c2f50] bg-[#0c1830]">
      <div className="w-full h-[calc(100vh-380px)] min-h-140">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
          fitViewOptions={{ padding: 0.25 }}
          connectionLineType={ConnectionLineType.SmoothStep}
          nodesConnectable={false}
          edgesReconnectable={false}
          nodesDraggable={false}
          elementsSelectable={false}
          panOnScroll
          zoomOnScroll={false}
          zoomOnPinch
          minZoom={0.3}
          maxZoom={1.8}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#1c2f50" gap={32} size={1.2} />
        </ReactFlow>
      </div>
    </div>
  );
}

export function CurriculumChainPanel() {
  const [viewMode, setViewMode] = useState<ViewMode>("categories");

  const viewTabs: { id: ViewMode; label: string; icon: typeof Layers }[] = [
    { id: "categories", label: "По категориям", icon: Layers },
    { id: "semesters", label: "По семестрам", icon: Calendar },
    { id: "trajectory", label: "Траектория", icon: ArrowDown },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-5">
        <div className="flex flex-wrap gap-2">
          {viewTabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setViewMode(id)}
              className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
                viewMode === id
                  ? "border-[#e2b54a] bg-[#13254a] text-[#f5dc9a]"
                  : "border-[#1c2f50] bg-[#0c1830] text-[#a9b8d0] hover:border-[#2b4572]"
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-start gap-2 text-sm text-[#7f92b0]">
          <Info size={16} className="shrink-0 mt-0.5" />
          <span>
            {viewMode === "categories" &&
              "Дисциплины сгруппированы по категориям К1–К4."}
            {viewMode === "semesters" &&
              "Расположение по семестрам с проверкой: предмет подсвечивается, если изучается раньше своего предшественника."}
            {viewMode === "trajectory" &&
              "Схема связей между предметами из каждой категории по порядку изучения."}
          </span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={viewMode}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {viewMode === "categories" && (
            <CategoriesView subjects={CURRICULUM_SUBJECTS} />
          )}
          {viewMode === "semesters" && (
            <SemestersView subjects={CURRICULUM_SUBJECTS} />
          )}
          {viewMode === "trajectory" && (
            <TrajectoryView subjects={CURRICULUM_SUBJECTS} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
