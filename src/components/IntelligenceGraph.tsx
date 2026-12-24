import React, { useRef, useEffect, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import type { GraphData, GraphNode } from '../types';
import { Maximize2, Minimize2 } from 'lucide-react';

interface IntelligenceGraphProps {
  data: GraphData;
  onFullscreenToggle: () => void;
}

export const IntelligenceGraph: React.FC<IntelligenceGraphProps> = ({ data, onFullscreenToggle }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<any>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  useEffect(() => {
    if (containerRef.current) {
      setDimensions({
        width: containerRef.current.clientWidth,
        height: data.viewportState.isFullscreen ? window.innerHeight - 100 : 400
      });
    }

    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: data.viewportState.isFullscreen ? window.innerHeight - 100 : 400
        });
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [data.viewportState.isFullscreen]);

  const getNodeColor = (node: GraphNode) => {
    switch (node.type) {
      case 'HOST': return '#00f0ff'; // Cyan
      case 'ARTIFACT': return '#ffea00'; // Yellow
      case 'MITRE_TACTIC': return '#ff3366'; // Crimson
      case 'EXTRACTED_VALUE': return '#00e676'; // Green
      default: return '#94a3b8';
    }
  };

  return (
    <div 
      className="glass-panel" 
      ref={containerRef}
      style={{ 
        position: 'relative', 
        marginTop: '2rem', 
        overflow: 'hidden',
        height: data.viewportState.isFullscreen ? 'calc(100vh - 100px)' : '400px',
        transition: 'height 0.3s ease'
      }}
    >
      <div style={{ 
        position: 'absolute', 
        top: 10, left: 10, zIndex: 10, 
        color: 'var(--text-primary)', 
        background: 'rgba(0,0,0,0.5)', 
        padding: '5px 10px', 
        borderRadius: '5px' 
      }}>
        Intelligence Graph
      </div>
      
      <button 
        onClick={onFullscreenToggle}
        style={{
          position: 'absolute', top: 10, right: 10, zIndex: 10,
          background: 'rgba(0, 240, 255, 0.2)', border: '1px solid var(--accent-color)',
          color: 'var(--text-primary)', padding: '5px', borderRadius: '5px',
          cursor: 'pointer'
        }}
      >
        {data.viewportState.isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
      </button>

      <ForceGraph2D
        ref={graphRef}
        width={dimensions.width}
        height={dimensions.height}
        graphData={data}
        nodeColor={getNodeColor}
        nodeLabel="label"
        linkColor={() => 'rgba(255, 255, 255, 0.2)'}
        linkDirectionalParticles={2}
        linkDirectionalParticleSpeed={() => 0.005}
        backgroundColor="transparent"
      />
    </div>
  );
};
