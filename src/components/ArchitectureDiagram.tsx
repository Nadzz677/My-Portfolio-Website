import type { ArchitectureEdge, ArchitectureNode } from '../types/portfolio';

interface ArchitectureDiagramProps {
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  activeLayerIndex: number | null;
  onSelectLayer: (layerIndex: number | null) => void;
}

function getAnchorPoint(
  source: ArchitectureNode,
  target: ArchitectureNode,
): { x1: number; y1: number; x2: number; y2: number; path: string; midX: number; midY: number } {
  const sCx = source.x + source.width / 2;
  const sCy = source.y + source.height / 2;
  const tCx = target.x + target.width / 2;
  const tCy = target.y + target.height / 2;

  const dx = tCx - sCx;
  const dy = tCy - sCy;

  let x1 = sCx;
  let y1 = sCy;
  let x2 = tCx;
  let y2 = tCy;

  if (Math.abs(dx) >= Math.abs(dy)) {
    if (dx > 0) {
      x1 = source.x + source.width;
      y1 = sCy;
      x2 = target.x;
      y2 = tCy;
    } else {
      x1 = source.x;
      y1 = sCy;
      x2 = target.x + target.width;
      y2 = tCy;
    }
    const cOffset = Math.max(24, Math.abs(x2 - x1) * 0.42);
    const dir = dx > 0 ? 1 : -1;
    const path = `M ${x1} ${y1} C ${x1 + cOffset * dir} ${y1}, ${x2 - cOffset * dir} ${y2}, ${x2} ${y2}`;
    return { x1, y1, x2, y2, path, midX: (x1 + x2) / 2, midY: (y1 + y2) / 2 - 6 };
  }

  if (dy > 0) {
    x1 = sCx;
    y1 = source.y + source.height;
    x2 = tCx;
    y2 = target.y;
  } else {
    x1 = sCx;
    y1 = source.y;
    x2 = tCx;
    y2 = target.y + target.height;
  }
  const cOffset = Math.max(20, Math.abs(y2 - y1) * 0.42);
  const dir = dy > 0 ? 1 : -1;
  const path = `M ${x1} ${y1} C ${x1} ${y1 + cOffset * dir}, ${x2} ${y2 - cOffset * dir}, ${x2} ${y2}`;
  return { x1, y1, x2, y2, path, midX: (x1 + x2) / 2 + 8, midY: (y1 + y2) / 2 };
}

export function ArchitectureDiagram({
  nodes,
  edges,
  activeLayerIndex,
  onSelectLayer,
}: ArchitectureDiagramProps) {
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));

  return (
    <div className="overflow-x-auto rounded-xl border border-[#27272A] bg-[#09090B]/95 p-4 sm:p-5">
      <svg
        viewBox="0 0 780 240"
        className="h-auto w-full min-w-[600px] select-none"
        role="img"
        aria-label="Interactive system architecture flow diagram"
      >
        <defs>
          <marker
            id="arch-arrow"
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#52525B" />
          </marker>
          <marker
            id="arch-arrow-active"
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#60A5FA" />
          </marker>
        </defs>

        {/* Subtle Architectural Grid Dots */}
        <pattern
          id="arch-grid"
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="12" cy="12" r="0.9" fill="#27272A" opacity="0.65" />
        </pattern>
        <rect x="0" y="0" width="780" height="240" rx="10" fill="url(#arch-grid)" />

        {/* Data Flow Edges */}
        <g>
          {edges.map((edge) => {
            const source = nodeMap.get(edge.from);
            const target = nodeMap.get(edge.to);
            if (!source || !target) return null;

            const geo = getAnchorPoint(source, target);
            const isHighlighted =
              activeLayerIndex !== null &&
              (source.layerIndex === activeLayerIndex ||
                target.layerIndex === activeLayerIndex);

            return (
              <g key={edge.id}>
                <path
                  d={geo.path}
                  fill="none"
                  stroke={isHighlighted ? '#60A5FA' : '#3F3F46'}
                  strokeWidth={isHighlighted ? 2 : 1.4}
                  strokeOpacity={
                    activeLayerIndex === null ? 0.8 : isHighlighted ? 1 : 0.25
                  }
                  markerEnd={
                    isHighlighted ? 'url(#arch-arrow-active)' : 'url(#arch-arrow)'
                  }
                  className="transition-all duration-200"
                />
                {/* Subtle animated flow pulse dashed overlay */}
                <path
                  d={geo.path}
                  fill="none"
                  stroke={isHighlighted ? '#93C5FD' : '#60A5FA'}
                  strokeWidth={isHighlighted ? 2 : 1.2}
                  strokeDasharray="4 8"
                  strokeOpacity={
                    activeLayerIndex === null ? 0.45 : isHighlighted ? 0.9 : 0.1
                  }
                  className="animate-flow-dash"
                />
                {edge.label && (
                  <text
                    x={geo.midX}
                    y={geo.midY}
                    textAnchor="middle"
                    fill={isHighlighted ? '#E4E4E7' : '#A1A1AA'}
                    fontSize="10.5"
                    fontFamily="JetBrains Mono, ui-monospace, monospace"
                    opacity={
                      activeLayerIndex === null ? 0.9 : isHighlighted ? 1 : 0.35
                    }
                    className="transition-opacity duration-200"
                  >
                    {edge.label}
                  </text>
                )}
              </g>
            );
          })}
        </g>

        {/* System Architecture Nodes */}
        <g>
          {nodes.map((node) => {
            const isSelected = activeLayerIndex === node.layerIndex;
            const isDimmed =
              activeLayerIndex !== null && activeLayerIndex !== node.layerIndex;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() =>
                  onSelectLayer(isSelected ? null : node.layerIndex)
                }
                onMouseEnter={() => onSelectLayer(node.layerIndex)}
                onMouseLeave={() => onSelectLayer(null)}
                role="button"
                tabIndex={0}
                aria-label={`${node.label}: ${node.sublabel}. Highlight layer 0${node.layerIndex + 1}.`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectLayer(isSelected ? null : node.layerIndex);
                  }
                }}
                opacity={isDimmed ? 0.38 : 1}
                className="cursor-pointer transition-opacity duration-200 focus:outline-none"
              >
                <rect
                  width={node.width}
                  height={node.height}
                  rx="12"
                  fill={isSelected ? '#161822' : '#111114'}
                  stroke={isSelected ? node.accent : '#27272A'}
                  strokeWidth={isSelected ? 1.8 : 1.2}
                />
                {/* Top subtle hairline color key */}
                <rect
                  x="14"
                  y="11"
                  width="24"
                  height="2.5"
                  rx="1.25"
                  fill={node.accent}
                  opacity={isSelected ? 1 : 0.78}
                />
                {/* Layer index micro label */}
                <text
                  x={node.width - 14}
                  y="16"
                  textAnchor="end"
                  fill="#71717A"
                  fontSize="10"
                  fontFamily="JetBrains Mono, ui-monospace, monospace"
                >
                  0{node.layerIndex + 1}
                </text>
                {/* Node title */}
                <text
                  x="14"
                  y={node.height / 2 + 4}
                  fill="#F4F4F5"
                  fontSize="13.5"
                  fontWeight="600"
                  fontFamily="Outfit, system-ui, sans-serif"
                >
                  {node.label}
                </text>
                {/* Node sublabel */}
                <text
                  x="14"
                  y={node.height - 13}
                  fill="#A1A1AA"
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, ui-monospace, monospace"
                >
                  {node.sublabel}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
