export type ComponentType =
    | 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR'
    | 'INPUT_SWITCH' | 'OUTPUT_LED'
    | 'CLOCK';

export interface Position {
    x: number;
    y: number;
}

export interface Node {
    id: string;
    componentId: string;
    type: 'input' | 'output';
    role: string | null; // e.g., 'A', 'B', 'Q' or index '0', '1'
    position?: Position; // Optional absolute position on canvas if needed
    value: boolean; // Current logic level
}

export interface CircuitComponent {
    id: string;
    type: ComponentType;
    position: Position;
    inputs: Node[];
    outputs: Node[];
    label?: string;
}

export interface Wire {
    id: string;
    sourceNodeId: string;
    targetNodeId: string;
    color?: string;
    state: boolean; // Current signal state on the wire
}

export interface CircuitState {
    components: Record<string, CircuitComponent>;
    wires: Record<string, Wire>;
    nodes: Record<string, Node>; // Quick lookup for nodes
    selectedComponentId: string | null;
    isRunning: boolean;
    time: number;
}
