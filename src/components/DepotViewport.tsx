import { ArrowDownRight, ChevronDown, ChevronUp, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ContainerId, DEPOT_CONTAINERS } from '../data/portfolioData';
import { DepotSceneController, initContainerDepotScene } from '../three/containerDepotScene';

interface DepotViewportProps {
  onNavigateSection: (sectionId: string) => void;
}

export default function DepotViewport({ onNavigateSection }: DepotViewportProps) {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<DepotSceneController | null>(null);

  const [selectedId, setSelectedId] = useState<ContainerId | null>(null);
  const [hoveredId, setHoveredId] = useState<ContainerId | null>(null);
  const [autoPatrol, setAutoPatrol] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const controller = initContainerDepotScene(mountEl, {
      onSelectContainer: (id) => setSelectedId(id),
      onHoverContainer: (id) => setHoveredId(id),
      onContextLostChange: (lost) => setContextLost(lost),
    });
    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  const handleSelectContainer = (id: ContainerId | null) => {
    const next = selectedId === id ? null : id;
    setSelectedId(next);
    controllerRef.current?.selectContainer(next);
  };

  const handleResetYard = () => {
    setSelectedId(null);
    controllerRef.current?.resetCamera();
  };

  const handleTogglePatrol = () => {
    const next = !autoPatrol;
    setAutoPatrol(next);
    controllerRef.current?.setAutoPatrol(next);
  };

  const activeContainer = DEPOT_CONTAINERS.find((c) => c.id === selectedId) ?? null;
  const hoveredContainer = DEPOT_CONTAINERS.find((c) => c.id === hoveredId) ?? null;

  return (
    <section
      id="section-depot"
      aria-label="Interactive 3D Shipping Container Depot"
      className="relative w-full h-[calc(100vh-65px)] min-h-[640px] max-h-[960px] overflow-hidden bg-[#190610] border-b border-[#D8C3A5]/15"
    >
      {/* Dedicated Isolated WebGL Mount Container */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

      {/* WebGL Context Lost Fallback */}
      {contextLost && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#190610] px-6 text-center">
          <p className="font-display text-3xl text-[#F7F3EC] tracking-tight">
            Aleena Fatima — Container Depot
          </p>
          <p className="mt-2 max-w-md text-sm text-[#D8C3A5]">
            3D WebGL viewport paused. Select any portfolio container below to explore full sections.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {DEPOT_CONTAINERS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onNavigateSection(c.targetSectionId)}
                className="rounded-lg border border-[#D8C3A5]/30 bg-[#4A102A] px-4 py-2 text-xs font-semibold text-[#F7F3EC] hover:bg-[#063F40] transition-colors cursor-pointer"
              >
                {c.code} · {c.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Top Architectural Header Overlay (Giant PROJECTS Typography + Developer Intro) */}
      <div className="pointer-events-none relative z-10 mx-auto flex max-w-[1380px] flex-col md:flex-row md:items-end justify-between px-6 pt-5 md:pt-7 gap-4">
        <div>
          <p className="font-mono-spec text-xs tracking-[0.18em] text-[#D8C3A5]">
            ALEENA FATIMA · WEBSITE DEVELOPER · CONTAINER DEPOT
          </p>
          <h1
            className="font-display font-bold uppercase tracking-tight leading-[0.88] text-[#F7F3EC] mt-1.5"
            style={{ fontSize: 'clamp(3.25rem, 7.5vw, 6.25rem)' }}
          >
            PROJECTS
          </h1>
        </div>

        <div className="pointer-events-auto flex flex-col items-start md:items-end gap-2">
          <p className="max-w-sm text-xs sm:text-sm text-[#E6DDD0]/90 md:text-right leading-relaxed">
            Click any 3D shipping container to engage the gantry crane, lift the cargo, and swing open the doors.
          </p>
          {hoveredContainer && !activeContainer && (
            <div className="rounded-md border border-[#D8C3A5]/35 bg-[#18050E]/92 px-3 py-1.5 text-xs text-[#F7F3EC]">
              <span className="font-mono-spec text-[#D8C3A5]">{hoveredContainer.code}</span>
              <span className="mx-2 text-[#D8C3A5]/50">·</span>
              <span className="font-semibold">{hoveredContainer.title}</span>
              <span className="ml-2 text-[#D8C3A5]">— Click to open</span>
            </div>
          )}
        </div>
      </div>

      {/* Container Reveal Glass Card (Solid high-contrast dark surface — no backdrop-blur over WebGL) */}
      {activeContainer && (
        <aside
          aria-label={`${activeContainer.title} Cargo Details`}
          className="pointer-events-auto absolute z-20 left-4 right-4 sm:left-6 sm:right-auto bottom-24 sm:bottom-28 w-auto sm:w-[410px] rounded-xl border border-[#D8C3A5]/35 bg-[#18050E]/95 p-5 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-4 border-b border-[#D8C3A5]/15 pb-3">
            <div>
              <p className="font-mono-spec text-[11px] tracking-wider text-[#D8C3A5]">
                {activeContainer.code} · {activeContainer.subtitle}
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#F7F3EC] mt-0.5">
                {activeContainer.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => handleSelectContainer(null)}
              aria-label="Close container details"
              className="rounded-md border border-[#D8C3A5]/25 p-1.5 text-[#D8C3A5] hover:bg-[#4A102A] hover:text-[#F7F3EC] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-xs sm:text-sm text-[#E6DDD0] leading-relaxed">
            {activeContainer.summary}
          </p>

          <ul className="mt-3 space-y-1.5">
            {activeContainer.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2 text-xs text-[#F7F3EC]">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#D8C3A5]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#D8C3A5]/15 pt-3">
            {activeContainer.metrics.map((m) => (
              <div key={m.label}>
                <p className="text-[11px] text-[#D8C3A5]/80">{m.label}</p>
                <p className="font-mono-spec text-xs font-semibold text-[#F7F3EC] mt-0.5">
                  {m.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateSection(activeContainer.targetSectionId)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#D8C3A5] px-4 py-2 text-xs font-semibold text-[#240714] hover:bg-[#F7F3EC] transition-colors cursor-pointer"
            >
              <span>{activeContainer.ctaLabel}</span>
              <ArrowDownRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetYard}
              className="inline-flex items-center justify-center rounded-lg border border-[#D8C3A5]/30 bg-[#063F40] px-3 py-2 text-xs font-medium text-[#F7F3EC] hover:bg-[#085254] transition-colors cursor-pointer"
            >
              Dock Back
            </button>
          </div>
        </aside>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="pointer-events-none absolute bottom-4 left-0 right-0 z-20 flex flex-col items-center px-4">
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-[#D8C3A5]/25 bg-[#18050E]/95 px-3 py-1 text-[11px] font-medium text-[#D8C3A5] hover:text-[#F7F3EC] transition-colors cursor-pointer"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Show Depot Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto flex max-w-[96vw] flex-wrap items-center justify-center gap-1.5 rounded-xl border border-[#D8C3A5]/25 bg-[#18050E]/95 px-3 py-2 shadow-xl">
            {DEPOT_CONTAINERS.map((container) => {
              const isActive = selectedId === container.id;
              return (
                <button
                  key={container.id}
                  type="button"
                  onClick={() => handleSelectContainer(container.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#D8C3A5] text-[#240714] font-semibold'
                      : 'bg-[#260916] text-[#F7F3EC] hover:bg-[#4A102A] border border-[#D8C3A5]/15'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-xs shrink-0"
                    style={{ backgroundColor: container.colorHex }}
                    aria-hidden="true"
                  />
                  <span>{container.title}</span>
                </button>
              );
            })}

            <div className="mx-1 hidden sm:block h-5 w-px bg-[#D8C3A5]/20" aria-hidden="true" />

            <button
              type="button"
              onClick={handleTogglePatrol}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8C3A5]/20 bg-[#063F40] px-3 py-1.5 text-xs font-medium text-[#F7F3EC] hover:bg-[#085254] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Toggle crane automatic yard patrol"
            >
              {autoPatrol ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{autoPatrol ? 'Pause Crane' : 'Patrol Crane'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetYard}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8C3A5]/20 bg-[#260916] px-3 py-1.5 text-xs font-medium text-[#D8C3A5] hover:bg-[#4A102A] hover:text-[#F7F3EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Reset camera and close active container"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Yard</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
