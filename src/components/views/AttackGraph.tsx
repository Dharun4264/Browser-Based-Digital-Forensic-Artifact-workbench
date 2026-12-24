import React, { useRef, useEffect, useState, useCallback } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { forceX, forceY, forceCollide } from 'd3-force-3d';
import type { GraphData, GraphNode } from '../../types';
import { ZoomIn, ZoomOut, Maximize2, Minimize2, RotateCcw, Crosshair, AlignCenter } from 'lucide-react';

interface AttackGraphProps {
  data:               GraphData;
  onFullscreenToggle: () => void;
}

/* ── Strict Color Palette ─────────────────────────────────────────────── */
const NODE_COLORS: Record<GraphNode['type'], string> = {
  HOST:            '#3b82f6', // Blue / Indigo
  ARTIFACT:        '#22d3ee', // Neon Cyan
  MITRE_TACTIC:    '#a855f7', // Purple
  EXTRACTED_VALUE: '#ef4444', // Red / Coral
};

/* Node radii: small and precise (6–10px max per spec) */
const NODE_RADII: Record<GraphNode['type'], number> = {
  HOST:            8,
  ARTIFACT:        6,
  MITRE_TACTIC:    7,
  EXTRACTED_VALUE: 5,
};

/* Horizontal lane positions (absolute px from center, ~250px apart) */
const LANE_X_PX: Record<GraphNode['type'], number> = {
  HOST:            -375,
  ARTIFACT:        -125,
  EXTRACTED_VALUE:  125,
  MITRE_TACTIC:    375,
};

const LEGEND = [
  { type: 'HOST',            label: 'Host Node',       color: '#3b82f6' },
  { type: 'ARTIFACT',        label: 'Artifact',        color: '#22d3ee' },
  { type: 'MITRE_TACTIC',    label: 'MITRE Tactic',    color: '#a855f7' },
  { type: 'EXTRACTED_VALUE', label: 'Extracted Value',  color: '#ef4444' },
] as const;

export const AttackGraph: React.FC<AttackGraphProps> = ({ data, onFullscreenToggle }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const graphRef     = useRef<any>(null);
  const [dims, setDims] = useState({ width: 800, height: 520 });
  const forcesConfigured = useRef(false);

  const isFS = data.viewportState.isFullscreen;

  /* ── Measure container ──────────────────────────────────────────────── */
  useEffect(() => {
    const measure = () => {
      if (containerRef.current) {
        setDims({
          width:  containerRef.current.clientWidth,
          height: isFS ? window.innerHeight - 57 : 520,
        });
      }
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [isFS]);

  /* ── Configure D3 forces for L→R topology with repulsion ─────────── */
  useEffect(() => {
    const fg = graphRef.current;
    if (!fg) return;

    // Strong charge repulsion — keeps nodes well apart
    const charge = fg.d3Force('charge');
    if (charge) {
      charge.strength(-400).distanceMax(600);
    }

    // Link distance: 200px minimum so edges span the lanes
    const link = fg.d3Force('link');
    if (link) {
      link.distance(200).strength(0.3);
    }

    // Horizontal lane force: absolute px positions (~250px between each lane)
    fg.d3Force('x', forceX<any>()
      .x((node: GraphNode) => LANE_X_PX[node.type] ?? 0)
      .strength(0.25)
    );

    // Gentle vertical centering
    fg.d3Force('y', forceY(0).strength(0.06));

    // Collision radius accounts for node radius + label text width (~130px)
    fg.d3Force('collide', forceCollide<any>()
      .radius((node: GraphNode) => (NODE_RADII[node.type] ?? 6) + 70)
      .strength(0.9)
      .iterations(4)
    );

    fg.d3ReheatSimulation();
    forcesConfigured.current = true;
  }, [data.nodes.length, dims.width]);

  /* ── Custom node painting: hollow rings with neon glow ─────────────── */
  const paintNode = useCallback((
    node: GraphNode & { x?: number; y?: number },
    ctx:  CanvasRenderingContext2D,
  ) => {
    const x     = node.x ?? 0;
    const y     = node.y ?? 0;
    const r     = NODE_RADII[node.type] ?? 6;
    const color = NODE_COLORS[node.type] ?? '#64748b';

    // Outer glow ring
    ctx.beginPath();
    ctx.arc(x, y, r + 2, 0, 2 * Math.PI);
    ctx.fillStyle = color + '15'; // 8% opacity glow halo
    ctx.fill();

    // Dark center fill (hollow look)
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fillStyle = '#070d1a';
    ctx.fill();

    // Neon border ring (2px stroke with glow)
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.strokeStyle = color;
    ctx.lineWidth   = 2;
    ctx.shadowColor = color;
    ctx.shadowBlur  = 8;
    ctx.stroke();

    // Reset shadow for text
    ctx.shadowBlur  = 0;
    ctx.shadowColor = 'transparent';

    // Bright center dot
    ctx.beginPath();
    ctx.arc(x, y, 1.5, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();

    // ── Label: offset strictly to the RIGHT (dx=20 from center, dy=4) ──
    const label     = node.label ?? '';
    const truncated = label.length > 20 ? label.slice(0, 18) + '...' : label;
    ctx.font         = '10px JetBrains Mono, monospace';
    ctx.textAlign    = 'left';      // textAnchor="start" equivalent
    ctx.textBaseline = 'middle';
    ctx.fillStyle    = color + 'cc'; // slightly transparent, matches node accent
    ctx.fillText(truncated, x + 20, y + 4);
  }, []);

  /* ── Pointer area for hover/click (slightly larger than visual node) ── */
  const paintPointerArea = useCallback((
    node:  GraphNode & { x?: number; y?: number },
    color: string,
    ctx:   CanvasRenderingContext2D,
  ) => {
    const r = NODE_RADII[node.type] ?? 6;
    ctx.beginPath();
    ctx.arc(node.x ?? 0, node.y ?? 0, r + 4, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }, []);

  /* ── Zoom controls ──────────────────────────────────────────────────── */
  const zoomIn    = () => graphRef.current?.zoom(graphRef.current.zoom() * 1.3, 300);
  const zoomOut   = () => graphRef.current?.zoom(graphRef.current.zoom() * 0.77, 300);
  const resetZoom = () => graphRef.current?.zoom(1, 400);
  const fitView   = () => graphRef.current?.zoomToFit(400, 60);
  const center    = () => { graphRef.current?.centerAt(0, 0, 400); graphRef.current?.zoom(1, 400); };

  return (
    <div className="fade-in">
      <div
        className="graph-container"
        ref={containerRef}
        style={{ height: isFS ? `calc(100vh - 57px)` : 560 }}
      >
        {/* Legend */}
        <div className="graph-legend">
          <div style={{
            fontFamily: 'var(--text-mono)', fontSize: 9,
            color: 'var(--text-secondary)', letterSpacing: '0.1em',
            textTransform: 'uppercase', marginBottom: 6,
          }}>
            Node Types
          </div>
          {LEGEND.map(l => (
            <div key={l.type} className="legend-item">
              <div className="legend-dot" style={{ background: l.color, boxShadow: `0 0 4px ${l.color}` }} />
              {l.label}
            </div>
          ))}
        </div>

        {/* Top-right: fullscreen + stats */}
        <div style={{
          position: 'absolute', top: 12, right: 12, zIndex: 20,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <div style={{
            fontFamily: 'var(--text-mono)', fontSize: 10,
            color: 'var(--text-secondary)',
            background: 'rgba(7,13,26,0.8)',
            border: '1px solid var(--border-dim)',
            borderRadius: 'var(--radius-sm)',
            padding: '3px 10px',
          }}>
            {data.nodes.length} NODES · {data.links.length} EDGES
          </div>
          <button
            id="btn-graph-fullscreen"
            className="graph-btn"
            onClick={onFullscreenToggle}
            title={isFS ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            {isFS ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>

        {/* Empty state overlay */}
        {data.nodes.length <= 1 && (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex',
            flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            zIndex: 10, gap: 12, pointerEvents: 'none',
          }}>
            <div style={{ opacity: 0.2 }}><AlignCenter size={48} color="var(--cyan)" /></div>
            <div style={{ fontFamily: 'var(--text-mono)', fontSize: 12, color: 'var(--text-secondary)' }}>
              Ingest artifacts to build attack graph topology
            </div>
          </div>
        )}

        <ForceGraph2D
          ref={graphRef}
          width={dims.width}
          height={dims.height}
          graphData={data}
          /* ── Node rendering: fully custom (REPLACE default blobs) ── */
          nodeCanvasObjectMode={() => 'replace'}
          nodeCanvasObject={paintNode}
          nodePointerAreaPaint={paintPointerArea}
          /* ── Links: thin faded lines (#334155 @ opacity 0.5) ── */
          linkColor={() => 'rgba(51, 65, 85, 0.4)'}
          linkWidth={1}
          linkDirectionalParticles={2}
          linkDirectionalParticleSpeed={() => 0.004}
          linkDirectionalParticleWidth={1.5}
          linkDirectionalParticleColor={() => 'rgba(34,211,238,0.5)'}
          /* ── General ── */
          backgroundColor="transparent"
          cooldownTicks={200}
          warmupTicks={80}
          onEngineStop={() => graphRef.current?.zoomToFit(400, 60)}
          enableNodeDrag={true}
          minZoom={0.3}
          maxZoom={6}
        />

        {/* Zoom toolbar */}
        <div className="graph-toolbar">
          <button id="btn-zoom-in"     className="graph-btn" onClick={zoomIn}    title="Zoom in"><ZoomIn size={13} /></button>
          <button id="btn-zoom-out"    className="graph-btn" onClick={zoomOut}   title="Zoom out"><ZoomOut size={13} /></button>
          <div className="graph-btn graph-btn--divider" />
          <button id="btn-zoom-reset"  className="graph-btn" onClick={resetZoom} title="Reset zoom"><RotateCcw size={13} /></button>
          <button id="btn-zoom-fit"    className="graph-btn" onClick={fitView}   title="Fit all"><Crosshair size={13} /></button>
          <button id="btn-zoom-center" className="graph-btn" onClick={center}    title="Center"><AlignCenter size={13} /></button>
        </div>
      </div>
    </div>
  );
};
