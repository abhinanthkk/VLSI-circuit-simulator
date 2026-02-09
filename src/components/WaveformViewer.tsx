import { Activity, Maximize2 } from 'lucide-react';
import { useCircuitStore } from '../store/useCircuitStore';

export default function WaveformViewer() {
    const history = useCircuitStore(s => s.history);
    const time = useCircuitStore(s => s.time);
    const components = useCircuitStore(s => s.components);

    // Filter history to only show tracked components (e.g., switches, outputs, or explicitly probed)
    // For now, show all nodes that have history
    const activeNodeIds = Object.keys(history);

    return (
        <div className="h-48 bg-vlsi-panel border-t border-vlsi-grid flex flex-col">
            <div className="h-8 bg-slate-50 border-b border-vlsi-grid flex items-center justify-between px-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                    <Activity className="w-3 h-3" /> TIMING DIAGRAM
                </div>
                <button className="hover:bg-slate-200 p-1 rounded">
                    <Maximize2 className="w-3 h-3 text-slate-500" />
                </button>
            </div>

            <div className="flex-1 overflow-x-auto overflow-y-auto p-2 bg-slate-900">
                {activeNodeIds.length === 0 && (
                    <div className="text-slate-500 text-xs flex items-center justify-center h-full">
                        Simulate interactions to see waveforms
                    </div>
                )}

                <div className="min-w-full">
                    {activeNodeIds.map(nodeId => {
                        // Try to find a label (component type + id)
                        const component = Object.values(components).find(c =>
                            c.inputs.some(i => i.id === nodeId) || c.outputs.some(o => o.id === nodeId)
                        );
                        const label = component ? `${component.type.substring(0, 3)}_${nodeId.substring(0, 4)}` : nodeId.substring(0, 8);
                        const data = history[nodeId] || [];

                        return (
                            <div key={nodeId} className="flex h-12 border-b border-slate-800 items-center">
                                <div className="w-24 text-slate-300 text-[10px] font-mono shrink-0 pl-2 truncate" title={nodeId}>
                                    {label}
                                </div>
                                <div className="relative flex-1 h-8 bg-slate-800/50 mr-2 rounded overflow-hidden">
                                    {/* SVG Render of waveform */}
                                    <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                                        <path
                                            d={(() => {
                                                // Simple digital waveform generator
                                                if (data.length === 0) return '';

                                                // We need to scale time to width
                                                // Let's assume 10px per time unit
                                                const scaleX = 20;

                                                let path = `M 0 ${data[0].value ? 2 : 28} `;
                                                let lastVal = data[0].value;

                                                data.forEach((point) => {
                                                    const x = point.time * scaleX;
                                                    const y = point.value ? 2 : 28; // High = 2px from top, Low = 28px from top (h=32)

                                                    if (point.value !== lastVal) {
                                                        path += `L ${x} ${lastVal ? 2 : 28} L ${x} ${y} `;
                                                    } else {
                                                        path += `L ${x} ${y} `;
                                                    }
                                                    lastVal = point.value;

                                                });

                                                // Draw to current time
                                                path += `L ${time * scaleX} ${lastVal ? 2 : 28}`;
                                                return path;
                                            })()}
                                            fill="none"
                                            stroke="#22c55e"
                                            strokeWidth="2"
                                        />
                                    </svg>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
