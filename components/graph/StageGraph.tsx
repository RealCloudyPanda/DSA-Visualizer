'use client'

import '@xyflow/react/dist/style.css'
import { Background, Controls, Handle, Position, ReactFlow, type Edge, type Node, type NodeProps } from '@xyflow/react'
import { memo, useMemo } from 'react'
import { NODE_H, NODE_W, place, type GraphStage } from './layout'

type StageData = GraphStage & { active: boolean; onSelect: (i: number) => void; index: number }
type StageNode = Node<StageData, 'stage'>

const StageCard = memo(function StageCard({ data }: NodeProps<StageNode>) {
  const pct = data.total ? Math.round((data.done / data.total) * 100) : 0
  return (
    <button type="button" className={`flow-stage${data.active ? ' active' : ''}${data.optional ? ' optional' : ''}${pct === 100 ? ' complete' : ''}`} style={{ width: NODE_W, height: NODE_H }}
      onClick={() => data.onSelect(data.index)} aria-label={`${data.title}, ${data.done} of ${data.total} solved${data.optional ? ', optional' : ''}`}>
      <Handle type="target" position={Position.Top} isConnectable={false} />
      <span className="flow-title">{data.title}</span>
      <span className="flow-bar"><i style={{ width: `${pct}%` }} /></span>
      <Handle type="source" position={Position.Bottom} isConnectable={false} />
    </button>
  )
})

const nodeTypes = { stage: StageCard }

export default function StageGraph({ stages, active, onSelect }: { stages: GraphStage[]; active: number | null; onSelect: (i: number) => void }) {
  const { nodes, edges } = useMemo(() => {
    const laid = place(stages.length)
    const nodes: StageNode[] = laid.nodes.map(p => {
      const s = stages[p.index]!
      return { id: String(p.index), type: 'stage', position: { x: p.x, y: p.y }, draggable: false, connectable: false, data: { ...s, index: p.index, active: active === p.index, onSelect } }
    })
    const edges: Edge[] = laid.edges.map(([a, b]) => ({ id: `${a}-${b}`, source: String(a), target: String(b), type: 'smoothstep', className: stages[b]?.optional ? 'edge-optional' : undefined }))
    return { nodes, edges }
  }, [stages, active, onSelect])

  return (
    <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} fitView fitViewOptions={{ padding: 0.15 }} minZoom={0.3} maxZoom={1.5}
      nodesDraggable={false} nodesConnectable={false} elementsSelectable={false} panOnScroll={false} zoomOnScroll={false} preventScrolling={false}
      proOptions={{ hideAttribution: false }} colorMode="dark" aria-label="Stage diagram">
      <Background gap={24} size={1} color="#2a3048" />
      <Controls showInteractive={false} position="bottom-right" />
    </ReactFlow>
  )
}
