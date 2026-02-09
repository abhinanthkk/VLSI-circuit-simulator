import { create } from 'zustand';
import type { CircuitState, ComponentType, Node, Position } from '../engine/types';

interface DrawingWireState {
    sourceNodeId: string;
    currentMousePos: Position;
}

interface CircuitStore extends CircuitState {
    drawingWire: DrawingWireState | null;
    history: Record<string, { time: number, value: boolean }[]>;

    addComponent: (type: ComponentType, position: Position) => void;
    removeComponent: (id: string) => void;
    updateComponentPosition: (id: string, position: Position) => void;

    // Wiring actions
    startWire: (nodeId: string) => void;
    updateWirePos: (pos: Position) => void;
    completeWire: (targetNodeId: string) => void;
    cancelWire: () => void;
    removeWire: (id: string) => void;

    setSimulationRunning: (isRunning: boolean) => void;
    stepSimulation: () => void;
    resetSimulation: () => void;
    toggleInput: (componentId: string) => void;
}

const createNodesForComponent = (componentId: string, type: ComponentType): { inputs: Node[], outputs: Node[] } => {
    const inputs: Node[] = [];
    const outputs: Node[] = [];

    if (['AND', 'OR', 'NAND', 'NOR', 'XOR'].includes(type)) {
        inputs.push({ id: `${componentId}-in-0`, componentId, type: 'input', role: 'A', value: false });
        inputs.push({ id: `${componentId}-in-1`, componentId, type: 'input', role: 'B', value: false });
        outputs.push({ id: `${componentId}-out`, componentId, type: 'output', role: 'Q', value: false });
    } else if (type === 'NOT') {
        inputs.push({ id: `${componentId}-in-0`, componentId, type: 'input', role: 'A', value: false });
        outputs.push({ id: `${componentId}-out`, componentId, type: 'output', role: 'Q', value: false });
    } else if (type === 'INPUT_SWITCH' || type === 'CLOCK') {
        outputs.push({ id: `${componentId}-out`, componentId, type: 'output', role: 'Q', value: false });
    } else if (type === 'OUTPUT_LED') {
        inputs.push({ id: `${componentId}-in-0`, componentId, type: 'input', role: 'A', value: false });
    }

    return { inputs, outputs };
}

// Logic evaluation
const evaluateComponent = (comp: any, inputs: Node[]): boolean => {
    const vals = inputs.map(i => i.value);
    switch (comp.type) {
        case 'AND': return vals[0] && vals[1];
        case 'OR': return vals[0] || vals[1];
        case 'NOT': return !vals[0];
        case 'NAND': return !(vals[0] && vals[1]);
        case 'NOR': return !(vals[0] || vals[1]);
        case 'XOR': return vals[0] !== vals[1];
        case 'INPUT_SWITCH': return inputs[0]?.value || false;
        default: return false;
    }
};

export const useCircuitStore = create<CircuitStore>((set, get) => ({
    components: {},
    wires: {},
    nodes: {},
    history: {},
    selectedComponentId: null,
    isRunning: false,
    time: 0,
    drawingWire: null,

    addComponent: (type, position) => {
        const id = crypto.randomUUID();
        const { inputs, outputs } = createNodesForComponent(id, type);

        set((state) => {
            const newNodes = { ...state.nodes };
            inputs.forEach(n => newNodes[n.id] = n);
            outputs.forEach(n => newNodes[n.id] = n);

            return {
                components: {
                    ...state.components,
                    [id]: { id, type, position, inputs, outputs }
                },
                nodes: newNodes
            };
        });
    },

    removeComponent: (id) => set((state) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { [id]: removed, ...rest } = state.components;
        return { components: rest };
    }),

    updateComponentPosition: (id, position) => set((state) => ({
        components: {
            ...state.components,
            [id]: { ...state.components[id], position }
        }
    })),

    startWire: (nodeId) => set({
        drawingWire: { sourceNodeId: nodeId, currentMousePos: { x: 0, y: 0 } }
    }),

    updateWirePos: (pos) => set((state) => {
        if (!state.drawingWire) return {};
        return { drawingWire: { ...state.drawingWire, currentMousePos: pos } };
    }),

    completeWire: (targetNodeId) => {
        set((state) => {
            if (!state.drawingWire) return {};

            const sourceId = state.drawingWire.sourceNodeId;
            const sourceNode = state.nodes[sourceId];
            const targetNode = state.nodes[targetNodeId];

            if (!sourceNode || !targetNode) return { drawingWire: null };
            if (sourceNode.componentId === targetNode.componentId) return { drawingWire: null };
            if (sourceNode.type === targetNode.type) return { drawingWire: null };

            const existing = Object.values(state.wires).find(w =>
                (w.sourceNodeId === sourceId && w.targetNodeId === targetNodeId) ||
                (w.sourceNodeId === targetNodeId && w.targetNodeId === sourceId)
            );
            if (existing) return { drawingWire: null };

            const properSourceId = sourceNode.type === 'output' ? sourceId : targetNodeId;
            const properTargetId = sourceNode.type === 'output' ? targetNodeId : sourceId;

            const id = crypto.randomUUID();
            const newWire = { id, sourceNodeId: properSourceId, targetNodeId: properTargetId, state: state.nodes[properSourceId].value };

            // Update target node value immediately
            const newNodes = { ...state.nodes };
            newNodes[properTargetId] = { ...newNodes[properTargetId], value: newWire.state };

            return {
                wires: { ...state.wires, [id]: newWire },
                nodes: newNodes,
                drawingWire: null
            };
        });
        get().stepSimulation();
    },

    cancelWire: () => set({ drawingWire: null }),

    removeWire: (id) => set((state) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { [id]: removed, ...rest } = state.wires;
        return { wires: rest };
    }),

    setSimulationRunning: (isRunning) => set({ isRunning }),

    stepSimulation: () => {
        const state = get();
        const { components, wires, nodes, history, time } = state;
        const newNodes = { ...nodes };
        const newWires = { ...wires };
        const newComponents = { ...components };
        const newHistory = { ...history };

        const newTime = time + 1;

        let stabilized = false;
        let iterations = 0;
        const MAX_ITERATIONS = 10;

        while (!stabilized && iterations < MAX_ITERATIONS) {
            stabilized = true;

            Object.values(newComponents).forEach(comp => {
                if (comp.type === 'INPUT_SWITCH') return;

                const compInputs = comp.inputs.map(i => newNodes[i.id]);
                const outputVal = evaluateComponent(comp, compInputs);

                comp.outputs.forEach(out => {
                    if (newNodes[out.id].value !== outputVal) {
                        newNodes[out.id] = { ...newNodes[out.id], value: outputVal };
                        stabilized = false;

                        if (!newHistory[out.id]) newHistory[out.id] = [];
                        newHistory[out.id].push({ time: newTime, value: outputVal });
                    }
                });
            });

            Object.values(newWires).forEach(wire => {
                const sourceVal = newNodes[wire.sourceNodeId].value;
                if (wire.state !== sourceVal) {
                    newWires[wire.id] = { ...wire, state: sourceVal };
                    stabilized = false;
                }
                if (newNodes[wire.targetNodeId].value !== sourceVal) {
                    newNodes[wire.targetNodeId] = { ...newNodes[wire.targetNodeId], value: sourceVal };
                    stabilized = false;
                }
            });

            iterations++;
        }

        set({
            nodes: newNodes,
            wires: newWires,
            components: newComponents,
            history: newHistory,
            time: newTime
        });

        set(state => {
            const updatedComponents = { ...state.components };
            Object.keys(updatedComponents).forEach(id => {
                updatedComponents[id] = {
                    ...updatedComponents[id],
                    inputs: updatedComponents[id].inputs.map(n => state.nodes[n.id]),
                    outputs: updatedComponents[id].outputs.map(n => state.nodes[n.id]),
                };
            });
            return { components: updatedComponents };
        });
    },

    resetSimulation: () => set({ time: 0, isRunning: false, history: {} }),

    toggleInput: (componentId) => {
        set(state => {
            const comp = state.components[componentId];
            if (!comp || comp.type !== 'INPUT_SWITCH') return {};

            const outputNode = comp.outputs[0];
            const newValue = !outputNode.value;
            const newTime = state.time + 1;

            const newNodes = { ...state.nodes };
            newNodes[outputNode.id] = { ...outputNode, value: newValue };

            const newComp = {
                ...comp,
                outputs: [{ ...outputNode, value: newValue }]
            };

            const newHistory = { ...state.history };
            if (!newHistory[outputNode.id]) newHistory[outputNode.id] = [];
            newHistory[outputNode.id].push({ time: newTime, value: newValue });

            return {
                nodes: newNodes,
                components: { ...state.components, [componentId]: newComp },
                history: newHistory,
                time: newTime
            };
        });
        get().stepSimulation();
    }
}));
