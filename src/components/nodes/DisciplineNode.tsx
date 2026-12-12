"use client";

import { memo, useState } from "react";
import { Handle, Position } from "@xyflow/react";
import { BookOpen, X } from "lucide-react";

export default memo(function DisciplineNode({ data }: any) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Handle type="target" position={Position.Top} />

      <div
        onClick={() => setOpen(true)}
        className="group w-115 cursor-pointer rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-7 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#e2b54a]/70"
      >
        <div className="flex items-start gap-5">
          <div className="shrink-0 rounded-2xl border border-[#e2b54a]/30 bg-[#e2b54a]/10 p-4">
            <BookOpen size={32} className="text-[#e2b54a]" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="wrap-break-word mb-3 text-2xl font-semibold leading-tight text-[#eaf0fa]">
              {data.name}
            </div>
            <div className="wrap-break-word text-[15.5px] leading-relaxed text-[#a9b8d0] line-clamp-5 group-hover:line-clamp-none">
              {data.annotation ||
                data.description?.slice(0, 220) ||
                "Загрузка аннотации..."}
            </div>
          </div>
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} />

      {/* Модальное окно */}
      {open && (
        <div
          className="fixed inset-0 z-999 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl overflow-hidden rounded-3xl border border-[#1c2f50] bg-[#0f1d36] shadow-2xl"
          >
            <div className="px-8 pt-8 pb-6 border-b border-slate-200 dark:border-slate-700 flex items-start gap-5 relative">
              <div className="rounded-2xl border border-[#e2b54a]/40 bg-[#e2b54a]/15 p-4 text-[#e2b54a]">
                <BookOpen size={36} />
              </div>

              <div className="flex-1">
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white pr-12 wrap-break-word">
                  {data.name}
                </h2>
              </div>

              <button
                onClick={() => setOpen(false)}
                className="absolute top-6 right-6 p-3 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X
                  size={28}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                />
              </button>
            </div>

            <div className="p-8 max-h-[75vh] overflow-y-auto">
              <h3 className="uppercase tracking-widest text-xs font-semibold text-slate-500 dark:text-slate-400 mb-4">
                ОПИСАНИЕ ДИСЦИПЛИНЫ
              </h3>
              <p className="text-[17px] leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
                {data.description ||
                  "Подробное описание дисциплины будет загружено из базы данных."}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
});
