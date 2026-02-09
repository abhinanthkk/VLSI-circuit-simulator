import React, { useRef, useEffect } from 'react';
import { useCircuitStore } from '../store/useCircuitStore';
import type { ComponentType } from '../engine/types';
import CircuitComponentItem from './CircuitComponentItem';

export default function Workspace() {
    const addComponent = useCircuitStore((state) => state.addComponent);
    const components = useCircuitStore((state) => state.components);
    const wires = useCircuitStore((state) => state.wires);
    const drawingWire = useCircuitStore((state) => state.drawingWire);
    const updateWirePos = useCircuitStore((state) => state.updateWirePos);
    const cancelWire = useCircuitStore((state) => state.cancelWire);
    const nodes = useCircuitStore((state) => state.nodes);

    const workspaceRef = useRef<HTMLDivElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const type = e.dataTransfer.getData('componentType') as ComponentType;

        if (type && workspaceRef.current) {
            const rect = workspaceRef.current.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            addComponent(type, { x, y });
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (drawingWire && workspaceRef.current) {
            const rect = workspaceRef.current.getBoundingClientRect();
            updateWirePos({
                x: e.clientX - rect.left,
                y: e.clientY - rect.top
            });
        }
    };

    // Cancel wire on escape
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && drawingWire) {
                cancelWire();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [drawingWire, cancelWire]);


    // Helper to get node position (needs to be more robust in real app, e.g. using refs map or calculation)
    const getNodePosition = (nodeId: string) => {
        const node = nodes[nodeId];
        if (!node) return { x: 0, y: 0 };
        const comp = components[node.componentId];
        if (!comp) return { x: 0, y: 0 };

        // Offset logic (naive)
        // Left side for inputs, Right side for outputs
        // Vertical offset based on index
        const isInput = node.type === 'input';
        const index = isInput ? comp.inputs.findIndex(n => n.id === nodeId) : comp.outputs.findIndex(n => n.id === nodeId);

        // These constants must match CSS relative positioning in CircuitComponentItem
        const xOffset = isInput ? -6 : 42; // Adjusted based on CSS
        const yOffset = 28 + (index * 16);

        return {
            x: comp.position.x + xOffset,
            y: comp.position.y + yOffset
        };
    };

    return (
        <div
            ref={workspaceRef}
            className="flex-1 bg-vlsi-bg relative overflow-hidden"
            style={{ backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '20px 20px' }}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onMouseMove={handleMouseMove}
            onClick={() => { if (drawingWire) cancelWire(); }}
        >
            {/* SVG Layer for Wires */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                {Object.values(wires).map(wire => {
                    const start = getNodePosition(wire.sourceNodeId);
                    const end = getNodePosition(wire.targetNodeId);
                    return (
                        <line
                            key={wire.id}
                            x1={start.x} y1={start.y}
                            x2={end.x} y2={end.y}
                            stroke={wire.state ? '#22c55e' : '#64748b'}
                            strokeWidth="2"
                        />
                    );
                })}
                {drawingWire && (() => {
                    const start = getNodePosition(drawingWire.sourceNodeId);
                    return (
                        <line
                            x1={start.x} y1={start.y}
                            x2={drawingWire.currentMousePos.x} y2={drawingWire.currentMousePos.y}
                            stroke="#0ea5e9"
                            strokeWidth="2"
                            strokeDasharray="5,5"
                        />
                    );
                })()}
            </svg>

            {Object.values(components).length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-slate-400 pointer-events-none">
                    <p>Drag components here to build circuit</p>
                </div>
            )}

            {Object.values(components).map(component => (
                <CircuitComponentItem key={component.id} component={component} />
            ))}
        </div>
    );
}
