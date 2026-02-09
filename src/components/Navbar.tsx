import { Cpu, HelpCircle, LayoutGrid, Activity, Code } from 'lucide-react';

export default function Navbar() {
    return (
        <nav className="h-14 bg-white border-b border-vlsi-grid flex items-center px-4 justify-between bg-opacity-90 backdrop-blur-sm z-10">
            <div className="flex items-center gap-3">
                <div className="bg-vlsi-accent/10 p-1.5 rounded-lg">
                    <Cpu className="w-6 h-6 text-vlsi-accent" />
                </div>
                <span className="font-semibold text-lg tracking-tight">VLSI Circuit Simulator</span>
            </div>

            <div className="flex items-center gap-6 text-sm font-medium text-slate-600">
                <button className="flex items-center gap-2 hover:text-vlsi-accent transition-colors">
                    <LayoutGrid className="w-4 h-4" /> Simulator
                </button>
                <button className="flex items-center gap-2 hover:text-vlsi-accent transition-colors">
                    <Code className="w-4 h-4" /> Verilog
                </button>
                <button className="flex items-center gap-2 hover:text-vlsi-accent transition-colors">
                    <Activity className="w-4 h-4" /> Waveforms
                </button>
            </div>

            <div className="flex items-center gap-4">
                <button className="hover:bg-slate-100 p-2 rounded-full transition-colors">
                    <HelpCircle className="w-5 h-5 text-slate-500" />
                </button>
            </div>
        </nav>
    );
}
