import React, { useState } from 'react';

type Meta = { uniqueDomains: number; total: number } | undefined;

export default function Gauge({ percent = 0, meta }: { percent?: number; meta?: Meta }) {
  const [hover, setHover] = useState(false);
  const clamped = Math.max(0, Math.min(100, percent));
  const angle = (clamped / 100) * 180;
  const color = clamped < 50 ? 'bg-red-500' : clamped < 75 ? 'bg-yellow-400' : 'bg-green-500';

  return (
    <div className="w-56 relative" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div className="w-56 h-28 rounded-t-full overflow-hidden bg-gray-200 relative">
        <div
          className={`absolute left-0 top-0 w-full h-full origin-bottom ${color}`}
          style={{ transform: `rotate(${angle - 180}deg)`, transformOrigin: 'center bottom' }}
        />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <div className="text-3xl font-bold">{Math.round(clamped)}%</div>
            <div className="text-xs">{meta?.uniqueDomains ?? 0} dominios / {meta?.total ?? 0}</div>
          </div>
        </div>
      </div>
      {hover && (
        <div className="absolute left-1/2 -translate-x-1/2 mt-2 p-2 text-sm rounded-xl bg-black text-white shadow">
          Índice = (dominios únicos / total) * 100<br/>
          = ({meta?.uniqueDomains ?? 0} / {meta?.total ?? 0}) * 100
        </div>
      )}
    </div>
  );
}
