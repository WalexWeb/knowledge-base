"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Background,
  MarkerType,
  ReactFlow,
  useEdgesState,
  useNodesState,
  ConnectionLineType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { TreePine, GraduationCap } from "lucide-react";
import { useKnowledgeTree } from "@/src/lib/knowledge-api";
import DisciplineNode from "@/src/components/nodes/DisciplineNode";
import SemesterNode from "@/src/components/nodes/SemesterNode";
import SpecializationNode from "@/src/components/nodes/SpecializationNode";
import { PageHeader } from "@/src/components/page-header";

const nodeTypes = {
  discipline: DisciplineNode,
  semester: SemesterNode,
  specialization: SpecializationNode,
};

export default function EducationTreePage() {
  const { directions, loading } = useKnowledgeTree();
  const specializations = useMemo(
    () => directions.flatMap((d) => d.specializations),
    [directions],
  );

  const [selectedSpecId, setSelectedSpecId] = useState<string>();

  useEffect(() => {
    if (!selectedSpecId && specializations.length > 0) {
      setSelectedSpecId(specializations[0].id);
    }
  }, [specializations, selectedSpecId]);

  const selectedSpec = useMemo(
    () => specializations.find((s) => s.id === selectedSpecId),
    [specializations, selectedSpecId],
  );

  const graph = useMemo(() => {
    if (!selectedSpec) return { nodes: [], edges: [] };

    const nodes: any[] = [];
    const edges: any[] = [];

    const START_X = 380;
    const SEMESTER_Y = 180;
    const DISCIPLINE_START_Y = 420;
    const SEMESTER_SPACING_X = 620;
    const DISCIPLINE_SPACING_Y = 300;

    // Специализация
    nodes.push({
      id: selectedSpec.id,
      type: "specialization",
      draggable: false,
      position: { x: 80, y: SEMESTER_Y },
      data: { label: selectedSpec.name },
    });

    let previousSemesterNodeId: string | null = null;

    selectedSpec.semesters
      .sort((a, b) => a.number - b.number)
      .forEach((semester, semIndex) => {
        const semesterX = START_X + semIndex * SEMESTER_SPACING_X;
        const semesterNodeId = `${selectedSpec.id}-semester-${semester.id}`;

        nodes.push({
          id: semesterNodeId,
          type: "semester",
          draggable: false,
          position: { x: semesterX, y: SEMESTER_Y },
          data: semester,
        });

        if (semIndex === 0) {
          edges.push({
            id: `edge-spec-${selectedSpec.id}-${semesterNodeId}`,
            source: selectedSpec.id,
            target: semesterNodeId,
            targetHandle: "left",
            type: "smoothstep",
            markerEnd: { type: MarkerType.ArrowClosed },
            style: { stroke: "#2b4572", strokeWidth: 3 },
          });
        } else if (previousSemesterNodeId) {
          edges.push({
            id: `edge-sem-${previousSemesterNodeId}-${semesterNodeId}`,
            source: previousSemesterNodeId,
            sourceHandle: "right",
            target: semesterNodeId,
            targetHandle: "left",
            type: "smoothstep",
            markerEnd: { type: MarkerType.ArrowClosed },
            style: { stroke: "#2b4572", strokeWidth: 3 },
          });
        }
        previousSemesterNodeId = semesterNodeId;

        const filteredDisciplines = semester.disciplines
          .map((d) => ({
            ...d,
            competencies: d.competencies.filter((c) => c.competenceType !== 2),
          }))
          .filter((d) => d.competencies.length > 0);

        let previousDiscNodeId: string | null = null;

        filteredDisciplines.forEach((discipline, discIndex) => {
          const discNodeId = `${semesterNodeId}-discipline-${discipline.id}`;

          nodes.push({
            id: discNodeId,
            type: "discipline",
            draggable: true,
            position: {
              x: semesterX,
              y: DISCIPLINE_START_Y + discIndex * DISCIPLINE_SPACING_Y,
            },
            data: discipline,
          });

          if (discIndex === 0) {
            edges.push({
              id: `edge-sem-disc-${semesterNodeId}-${discNodeId}`,
              source: semesterNodeId,
              sourceHandle: "bottom",
              target: discNodeId,
              type: "smoothstep",
              markerEnd: { type: MarkerType.ArrowClosed },
              style: { stroke: "#6a9bff", strokeWidth: 2.5 },
            });
          }

          if (previousDiscNodeId) {
            edges.push({
              id: `edge-chain-disc-${previousDiscNodeId}-${discNodeId}`,
              source: previousDiscNodeId,
              target: discNodeId,
              type: "smoothstep",
              markerEnd: { type: MarkerType.ArrowClosed },
              style: { stroke: "#2b4572", strokeWidth: 2 },
            });
          }
          previousDiscNodeId = discNodeId;
        });
      });

    return { nodes, edges };
  }, [selectedSpec]);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    setNodes(graph.nodes as any);
    setEdges(graph.edges as any);
  }, [graph]);

  if (loading) {
    return (
      <div className="dark-theme min-h-screen flex items-center justify-center text-[#a9b8d0]">
        Загрузка древа...
      </div>
    );
  }

  return (
    <div className="dark-theme min-h-screen">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 h-150 w-150 rounded-full bg-[#e2b54a]/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-150 w-150 rounded-full bg-[#1b3f9a]/20 blur-3xl" />
      </div>

      <div className="relative z-10">
        <PageHeader currentPage="education-tree" />

        <main className="max-w-[96vw] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <h1 className="mt-5 text-5xl font-bold tracking-tight sm:text-7xl">
              Древо{" "}
              <span className="bg-linear-to-r from-[#e2b54a] via-[#f5dc9a] to-[#e2b54a] bg-clip-text text-transparent">
                обучения
              </span>
            </h1>
            <p className="mt-4 text-lg text-[#a9b8d0]">
              Визуализация учебного плана специализации
            </p>
          </motion.div>

          {/* Выбор специализации */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-6"
          >
            <div className="mb-4 flex items-center gap-3">
              <GraduationCap size={20} className="text-[#e2b54a]" />
              <span className="font-medium text-[#a9b8d0]">Специализация:</span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
              {specializations.map((spec) => (
                <motion.button
                  key={spec.id}
                  onClick={() => setSelectedSpecId(spec.id)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className={`whitespace-nowrap rounded-xl border px-6 py-3 text-sm font-medium transition-all ${
                    selectedSpecId === spec.id
                      ? "border-[#e2b54a] bg-[#13254a] text-[#f5dc9a]"
                      : "border-[#1c2f50] bg-[#0c1830] text-[#a9b8d0] hover:border-[#2b4572]"
                  }`}
                >
                  {spec.name}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Древо */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-3xl border border-[#1c2f50] bg-[#0c1830]"
          >
            <div className="w-full h-[calc(100vh-340px)] min-h-180">
              <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                fitView
                connectionLineType={ConnectionLineType.SmoothStep}
                nodesConnectable={false}
                edgesReconnectable={false}
                minZoom={0.3}
                maxZoom={1.8}
                proOptions={{ hideAttribution: true }}
              >
                <Background color="#1c2f50" gap={28} size={1.2} />
              </ReactFlow>
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  );
}
