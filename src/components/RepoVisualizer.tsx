"use client";

import React, { useCallback, useEffect, useState, useMemo } from 'react';
import {
  ReactFlow,
  Node,
  Edge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  NodeTypes,
  Handle,
  Position,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { GitHubTreeItem, GitHubRepo, downloadFile, downloadFolderAsZip } from '@/lib/github-api';
import { FileIcon, FolderIcon, FolderOpenIcon, ChevronDown, ChevronRight, Download, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

interface FileNodeData extends Record<string, unknown> {
  label: string;
  type: 'file' | 'folder' | 'root';
  size?: number;
  path: string;
  extension?: string;
  isExpanded?: boolean;
  childCount?: number;
  owner?: string;
  repo?: string;
  onDownload?: (path: string, isFolder: boolean) => void;
}

interface TreeNode {
  path: string;
  name: string;
  type: 'file' | 'folder';
  children?: TreeNode[];
  size?: number;
}

function buildTree(items: GitHubTreeItem[]): TreeNode {
  const root: TreeNode = {
    path: '',
    name: 'root',
    type: 'folder',
    children: [],
  };

  items.forEach((item) => {
    const parts = item.path.split('/');
    let current = root;

    parts.forEach((part, index) => {
      const isLast = index === parts.length - 1;
      const path = parts.slice(0, index + 1).join('/');

      if (!current.children) {
        current.children = [];
      }

      let child = current.children.find((c) => c.name === part);

      if (!child) {
        child = {
          path,
          name: part,
          type: isLast && item.type === 'blob' ? 'file' : 'folder',
          children: isLast && item.type === 'blob' ? undefined : [],
          size: item.size,
        };
        current.children.push(child);
      }

      current = child;
    });
  });

  return root;
}

const FileNode = ({ data, selected }: { data: FileNodeData; selected: boolean }) => {
  const [isHovered, setIsHovered] = useState(false);
  const isFolder = data.type === 'folder';
  const isRoot = data.type === 'root';

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (data.onDownload) {
      data.onDownload(data.path, isFolder || isRoot);
    }
  };
  
  const getFileColor = (ext?: string) => {
    if (!ext) return 'bg-gray-500/20 border-gray-500/40';
    const colors: Record<string, string> = {
      ts: 'bg-teal-500/20 border-teal-500/40',
      tsx: 'bg-teal-400/20 border-teal-400/40',
      js: 'bg-amber-500/20 border-amber-500/40',
      jsx: 'bg-amber-400/20 border-amber-400/40',
      css: 'bg-rose-500/20 border-rose-500/40',
      json: 'bg-emerald-500/20 border-emerald-500/40',
      md: 'bg-slate-500/20 border-slate-500/40',
      html: 'bg-orange-500/20 border-orange-500/40',
      py: 'bg-blue-600/20 border-blue-600/40',
      java: 'bg-red-500/20 border-red-500/40',
      go: 'bg-cyan-500/20 border-cyan-500/40',
    };
    return colors[ext] || 'bg-gray-500/20 border-gray-500/40';
  };

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Handle type="target" position={Position.Top} className="bg-emerald-500/50 border-emerald-500" />
      
      <div
        className={`
          min-w-[180px] px-4 py-3 rounded-lg border backdrop-blur-sm
          transition-all duration-200 cursor-pointer
          ${selected 
            ? 'bg-emerald-500/20 border-emerald-500/60 shadow-lg shadow-emerald-500/20' 
            : isRoot
            ? 'bg-slate-500/10 border-slate-500/40 hover:bg-slate-500/20'
            : isFolder
            ? 'bg-yellow-500/10 border-yellow-500/40 hover:bg-yellow-500/20'
            : `${getFileColor(data.extension)} hover:opacity-80`
          }
        `}
      >
        <div className="flex items-center gap-2">
          {isRoot ? (
            <FolderIcon className="w-4 h-4 text-slate-400" />
          ) : isFolder ? (
            data.isExpanded ? (
              <FolderOpenIcon className="w-4 h-4 text-yellow-400" />
            ) : (
              <FolderIcon className="w-4 h-4 text-yellow-400" />
            )
          ) : (
            <FileIcon className="w-4 h-4 text-gray-400" />
          )}
          
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {data.label}
            </p>
            {data.size !== undefined && !isFolder && (
              <p className="text-xs text-muted-foreground">
                {(data.size / 1024).toFixed(1)} KB
              </p>
            )}
            {isFolder && data.childCount !== undefined && (
              <p className="text-xs text-muted-foreground">
                {data.childCount} items
              </p>
            )}
          </div>

          {isFolder && (
            <div className="opacity-60">
              {data.isExpanded ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </div>
          )}
        </div>

        {/* Download button - show on hover (desktop) or when selected (mobile) */}
        <AnimatePresence>
          {(isHovered || selected) && !isRoot && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={handleDownload}
              className="absolute -top-2 -right-2 p-1.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg transition-colors z-10"
              title={isFolder ? "Download folder as ZIP" : "Download file"}
            >
              <Download className="w-3 h-3" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <Handle type="source" position={Position.Bottom} className="bg-emerald-500/50 border-emerald-500" />
    </motion.div>
  );
};

const nodeTypes: NodeTypes = {
  fileNode: FileNode,
};

interface RepoVisualizerProps {
  treeItems: GitHubTreeItem[];
  repoData: GitHubRepo;
  accessToken?: string;
}

export default function RepoVisualizer({ treeItems, repoData, accessToken }: RepoVisualizerProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<FileNodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['root']));

  const proOptions = { hideAttribution: true };

  const tree = useMemo(() => buildTree(treeItems), [treeItems]);

  // Parse owner and repo from repoData
  const owner = repoData.owner.login;
  const repo = repoData.name;

  const handleDownload = useCallback(async (path: string, isFolder: boolean) => {
    try {
      toast.loading(isFolder ? 'Preparing ZIP...' : 'Downloading file...');
      
      if (isFolder) {
        const zipBlob = await downloadFolderAsZip(owner, repo, path, treeItems, accessToken);
        const url = URL.createObjectURL(zipBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${path.split('/').pop() || 'folder'}.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success('Folder downloaded successfully!');
      } else {
        const fileBlob = await downloadFile(owner, repo, path, accessToken);
        const url = URL.createObjectURL(fileBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = path.split('/').pop() || 'file';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success('File downloaded successfully!');
      }
    } catch (error) {
      console.error('Download failed:', error);
      toast.error('Download failed. Please try again.');
    } finally {
      toast.dismiss();
    }
  }, [owner, repo, treeItems, accessToken]);

  const generateNodesAndEdges = useCallback(() => {
    const newNodes: Node<FileNodeData>[] = [];
    const newEdges: Edge[] = [];
    let nodeId = 0;

    const processNode = (
      treeNode: TreeNode,
      parentId: string | null,
      level: number,
      siblingIndex: number,
      parentSiblingCount: number
    ) => {
      const id = `node-${nodeId++}`;
      const isExpanded = expandedFolders.has(treeNode.path || 'root');
      const extension = treeNode.type === 'file' 
        ? treeNode.name.split('.').pop()?.toLowerCase() 
        : undefined;

      // Calculate position
      const horizontalSpacing = 250;
      const verticalSpacing = 100;
      const x = level * horizontalSpacing;
      const y = siblingIndex * verticalSpacing - (parentSiblingCount * verticalSpacing) / 2;

      newNodes.push({
        id,
        type: 'fileNode',
        position: { x, y },
        data: {
          label: treeNode.name === 'root' ? repoData.full_name : treeNode.name,
          type: treeNode.name === 'root' ? 'root' : treeNode.type === 'folder' ? 'folder' : 'file',
          size: treeNode.size,
          path: treeNode.path || 'root',
          extension,
          isExpanded,
          childCount: treeNode.children?.length,
          owner,
          repo,
          onDownload: handleDownload,
        },
      });

      if (parentId) {
        newEdges.push({
          id: `edge-${parentId}-${id}`,
          source: parentId,
          target: id,
          type: 'smoothstep',
          animated: false,
          style: { 
            stroke: 'var(--color-border)',
            strokeWidth: 2,
          },
        });
      }

      if (isExpanded && treeNode.children && treeNode.children.length > 0) {
        treeNode.children.forEach((child, index) => {
          processNode(child, id, level + 1, index, treeNode.children!.length);
        });
      }
    };

    processNode(tree, null, 0, 0, 1);

    return { nodes: newNodes, edges: newEdges };
  }, [tree, expandedFolders, repoData.full_name, owner, repo, handleDownload]);

  useEffect(() => {
    const { nodes: newNodes, edges: newEdges } = generateNodesAndEdges();
    setNodes(newNodes);
    setEdges(newEdges);
  }, [generateNodesAndEdges, setNodes, setEdges]);

  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node<FileNodeData>) => {
      if (node.data.type === 'folder' || node.data.type === 'root') {
        setExpandedFolders((prev) => {
          const next = new Set(prev);
          if (next.has(node.data.path)) {
            next.delete(node.data.path);
          } else {
            next.add(node.data.path);
          }
          return next;
        });
      }
    },
    []
  );

  return (
    <div className="w-full h-full bg-background/50 rounded-lg border border-border overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        proOptions={proOptions}
        fitView
        minZoom={0.1}
        maxZoom={1.5}
        defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
        className="bg-linear-to-br from-background via-background to-muted/20"
      >
        <Background color="var(--color-muted-foreground)" gap={20} size={1} />
        <Controls className="bg-card text-muted border-border shadow-lg" />
        <MiniMap 
          className="bg-card text-muted border-border" 
          nodeColor={(node) => {
            const data = node.data as FileNodeData;
            if (data.type === 'root') return '#64748b';
            if (data.type === 'folder') return '#eab308';
            return '#6b7280';
          }}
        />
      </ReactFlow>
    </div>
  );
}
