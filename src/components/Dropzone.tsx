import React, { useCallback, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { ParserEngine } from '../lib/ParserEngine';
import type { ArtifactRecord, GraphNode, GraphLink } from '../types';

interface DropzoneProps {
  onArtifactParsed: (parsed: { record: ArtifactRecord, nodes: GraphNode[], links: GraphLink[] }) => void;
}

export const Dropzone: React.FC<DropzoneProps> = ({ onArtifactParsed }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFile = async (file: File) => {
    setIsProcessing(true);
    try {
      const parsed = await ParserEngine.parseFile(file);
      onArtifactParsed(parsed);
    } catch (error) {
      console.error("Failed to parse file:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      processFile(file);
    }
  }, [onArtifactParsed]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div 
      className={`glass-panel dropzone ${isDragging ? 'dragging' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        padding: '3rem',
        textAlign: 'center',
        borderStyle: 'dashed',
        borderWidth: '2px',
        borderColor: isDragging ? 'var(--accent-color)' : 'var(--panel-border)',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        position: 'relative'
      }}
    >
      <input 
        type="file" 
        onChange={handleFileInput} 
        style={{
          position: 'absolute',
          top: 0, left: 0, width: '100%', height: '100%',
          opacity: 0, cursor: 'pointer'
        }}
      />
      <UploadCloud 
        size={48} 
        color={isDragging ? 'var(--accent-color)' : 'var(--text-secondary)'} 
        style={{ marginBottom: '1rem', transition: 'color 0.3s ease' }}
      />
      <h3>{isProcessing ? 'Processing Binary Stream...' : 'Drop Artifact Here'}</h3>
      <p style={{ color: 'var(--text-secondary)' }}>
        Zero-trust client-side parsing. Files never leave your browser.
      </p>
    </div>
  );
};
