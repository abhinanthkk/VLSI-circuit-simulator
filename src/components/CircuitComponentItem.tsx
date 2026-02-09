import React from 'react';
import type { CircuitComponent } from '../engine/types';
import { useCircuitStore } from '../store/useCircuitStore';

interface Props {
    component: CircuitComponent;
}

export default function CircuitComponentItem({ component }: Props) {
    const updatePosition = useCircuitStore(s => s.updateComponentPosition);
    const startWire = useCircuitStore(s => s.startWire);
    const completeWire = useCircuitStore(s => s.completeWire);
    const drawingWire = useCircuitStore(s => s.drawingWire);
    const toggleInput = useCircuitStore(s => s.toggleInput);

    // Helper to stop propagation for pins so drag doesn't start
    const handlePinClick = (e: React.MouseEvent, nodeId: string) => {
        e.stopPropagation();
        if (drawingWire) {
            completeWire(nodeId);
        } else {
            startWire(nodeId);
        }
    };

    return (
        <div
            className={`absolute bg-white border-2 rounded px-2 py-1 shadow-md select-none cursor-move flex flex-col items-center z-10 ${component.type === 'INPUT_SWITCH' ? 'border-blue-500 cursor-pointer' : 'border-slate-800'
                }`}
            style={{ left: component.position.x, top: component.position.y }}
            onDoubleClick={(e) => {
                if (component.type === 'INPUT_SWITCH') {
                    e.stopPropagation();
                    toggleInput(component.id);
                }
            }}
            onMouseDown={(e) => {
                // Implement drag logic
                const startX = e.clientX - component.position.x;
                const startY = e.clientY - component.position.y;

                const moveHandler = (moveEvent: MouseEvent) => {
                    updatePosition(component.id, {
                        x: moveEvent.clientX - startX,
                        y: moveEvent.clientY - startY
                    });
                };

                const upHandler = () => {
                    document.removeEventListener('mousemove', moveHandler);
                    document.removeEventListener('mouseup', upHandler);
                };

                document.addEventListener('mousemove', moveHandler);
                document.addEventListener('mouseup', upHandler);
            }}
        >
            <div className="font-bold text-xs">{component.type}</div>

            {component.type === 'INPUT_SWITCH' && (
                <div className={`mt-1 text-xs font-mono px-1 rounded border ${component.outputs[0]?.value ? 'bg-green-100 text-green-700 border-green-300' : 'bg-slate-100 text-slate-500 border-slate-300'}`}>
                    {component.outputs[0]?.value ? '1' : '0'}
                </div>
            )}

            {component.type === 'OUTPUT_LED' && (
                <div className={`w-4 h-4 rounded-full mt-1 border border-slate-400 transition-colors duration-200 ${component.inputs[0]?.value ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.6)]' : 'bg-slate-800'}`}></div>
            )}

            <div className="flex justify-between w-full gap-2 mt-1">
                {component.inputs.length > 0 && (
                    <div className="flex flex-col gap-1 -ml-3">
                        {component.inputs.map(input => (
                            <div
                                key={input.id}
                                className={`w-3 h-3 rounded-full border border-slate-600 hover:scale-125 transition-transform cursor-pointer ${input.value ? 'bg-green-500' : 'bg-slate-300'
                                    }`}
                                title={input.role || 'Input'}
                                onMouseDown={(e) => handlePinClick(e, input.id)}
                            />
                        ))}
                    </div>
                )}
                {component.outputs.length > 0 && (
                    <div className="flex flex-col gap-1 -mr-3">
                        {component.outputs.map(output => (
                            <div
                                key={output.id}
                                className={`w-3 h-3 rounded-full border border-slate-600 hover:scale-125 transition-transform cursor-pointer ${output.value ? 'bg-green-500' : 'bg-slate-300'
                                    }`}
                                title={output.role || 'Output'}
                                onMouseDown={(e) => handlePinClick(e, output.id)}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
