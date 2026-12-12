"use client";

import { Handle, Position } from "@xyflow/react";
import { Layers } from "lucide-react";

export default function SemesterNode({ data }: any) {
  return (
    <>
      <Handle type="target" position={Position.Left} id="left" />
      <Handle type="source" position={Position.Right} id="right" />
      <Handle type="source" position={Position.Bottom} id="bottom" />

      <div className="rounded-3xl border border-[#2b4572] bg-[#0f1d36] px-10 py-6 shadow-lg transition-all hover:border-[#e2b54a]/50">
        <div className="flex items-center gap-4">
          <Layers size={26} className="text-[#6a9bff]" />
          <div className="text-2xl font-bold text-[#eaf0fa]">
            {data.number} семестр
          </div>
        </div>
      </div>
    </>
  );
}
