import { Search, ChevronDown } from 'lucide-react';

export default function Sidebar() {
    const categories = [
        { title: 'Logic Gates', items: ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR'] },
        { title: 'Combinational', items: ['Half Adder', 'Full Adder', 'MUX 2:1', 'Decoder 2:4'] },
        { title: 'Sequential', items: ['D Flip-Flop', 'JK Flip-Flop', 'T Flip-Flop', '4-bit Counter'] },
        { title: 'IO', items: ['Switch', 'Button', 'LED', '7-Segment'] }
    ];

    return (
        <aside className="w-64 bg-vlsi-panel border-r border-vlsi-grid flex flex-col h-full">
            <div className="p-4 border-b border-vlsi-grid">
                <div className="relative">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search components..."
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-vlsi-accent/20 focus:border-vlsi-accent transition-all"
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {categories.map((cat, idx) => (
                    <div key={idx}>
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                            {cat.title}
                            <ChevronDown className="w-3 h-3" />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            {cat.items.map((item) => (
                                <div
                                    key={item}
                                    className="bg-white border border-slate-200 p-3 rounded-md text-sm text-center shadow-sm cursor-grab hover:border-vlsi-accent hover:shadow-md transition-all active:cursor-grabbing"
                                    draggable
                                    onDragStart={(e) => {
                                        // Convert "D Flip-Flop" to "D_FLIP_FLOP" or similar if needed, 
                                        // or just pass index/name and handle mapping in Workspace.
                                        // For now, let's assume item names map to ComponentType after some normalization
                                        let type = item.toUpperCase().replace(/ /g, '_').replace(/-/, '_');
                                        // Fix specific names if needed
                                        if (type === 'SWITCH') type = 'INPUT_SWITCH';
                                        if (type === 'LED') type = 'OUTPUT_LED';

                                        e.dataTransfer.setData('componentType', type);
                                    }}
                                >
                                    {item}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </aside>
    );
}
