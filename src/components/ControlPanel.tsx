import { Play, RotateCcw, Box } from 'lucide-react';

export default function ControlPanel() {
    return (
        <aside className="w-64 bg-vlsi-panel border-l border-vlsi-grid flex flex-col h-full">
            <div className="p-4 border-b border-vlsi-grid">
                <h3 className="font-semibold text-sm flex items-center gap-2">
                    <Box className="w-4 h-4 text-vlsi-accent" />
                    Properties
                </h3>
            </div>

            <div className="flex-1 p-4 text-sm text-slate-500 text-center flex items-center justify-center border-b border-vlsi-grid">
                No component selected
            </div>

            <div className="p-4 bg-slate-50">
                <h3 className="font-semibold text-sm mb-3">Simulation</h3>
                <div className="flex gap-2 mb-4">
                    <button className="flex-1 bg-vlsi-accent text-white py-2 rounded-md font-medium text-sm hover:bg-sky-600 transition-colors flex items-center justify-center gap-2">
                        <Play className="w-4 h-4" /> Run
                    </button>
                    <button className="px-3 py-2 bg-white border border-slate-200 rounded-md text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-colors">
                        <RotateCcw className="w-4 h-4" />
                    </button>
                </div>

                <div className="bg-white p-3 rounded border border-slate-200">
                    <div className="text-xs text-slate-500 uppercase mb-2 font-semibold">Status</div>
                    <div className="flex items-center gap-2 text-sm text-green-600">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        Ready
                    </div>
                </div>
            </div>
        </aside>
    );
}
