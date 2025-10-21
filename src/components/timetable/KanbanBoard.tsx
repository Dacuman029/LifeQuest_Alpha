
'use client';

import React, { useState } from 'react';
import './kanban.css';
import { cn } from '@/lib/utils';
import type { Task } from '@/lib/types';
import { Button } from '../ui/button';
import { Plus, X, ChevronDown, ChevronsLeftRight, ChevronsRightLeft, ChevronUp } from 'lucide-react';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import type { NotionTableData } from './NotionTable';
import { useIsMobile } from '@/hooks/use-mobile';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { ScrollArea } from '../ui/scroll-area';

export type KanbanCard = {
    id: string;
    title: string;
    description: string;
    difficulty: Task['difficulty'];
};

export type KanbanColumn = {
    id: string;
    title: string;
    cards: KanbanCard[];
};

export type KanbanData = {
    columns: KanbanColumn[];
}

interface KanbanBoardProps {
    data: KanbanData;
    onChange: (data: KanbanData) => void;
    className?: string;
    style?: React.CSSProperties;
}

const difficultyColors = {
    'Easy': 'border-green-500/50 bg-green-500/10 text-green-300',
    'Medium': 'border-orange-500/50 bg-orange-500/10 text-orange-300',
    'Hard': 'border-red-500/50 bg-red-500/10 text-red-300',
    'N/A': 'border-gray-500/50 bg-gray-500/10 text-gray-400'
};

const EditableCardTitle = ({ initialTitle, onSave }: { initialTitle: string, onSave: (newTitle: string) => void }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [title, setTitle] = useState(initialTitle);
    const inputRef = React.useRef<HTMLInputElement>(null);

    const handleSave = () => {
        if (title.trim()) {
            onSave(title);
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSave();
        } else if (e.key === 'Escape') {
            setTitle(initialTitle);
            setIsEditing(false);
        }
    };

    React.useEffect(() => {
        if (isEditing) {
            inputRef.current?.focus();
        }
    }, [isEditing]);

    if (isEditing) {
        return (
            <Input
                ref={inputRef}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
                className="kanban-card-title-input"
            />
        );
    }

    return (
        <h4 className="kanban-card-title" onClick={() => setIsEditing(true)}>
            {title}
        </h4>
    );
};

const SingleColumnView: React.FC<{
    column: KanbanColumn;
    onCardTitleChange: (cardId: string, columnId: string, newTitle: string) => void;
}> = ({ column, onCardTitleChange }) => {
    return (
        <div className="space-y-2">
            {column.cards.map(card => (
                <div key={card.id} className="kanban-card">
                    <EditableCardTitle 
                        initialTitle={card.title} 
                        onSave={(newTitle) => onCardTitleChange(card.id, column.id, newTitle)}
                    />
                    <p className="kanban-card-description">{card.description}</p>
                    <div className="kanban-card-footer">
                        <Badge variant="outline" className={cn("text-xs", difficultyColors[card.difficulty])}>
                            {card.difficulty}
                        </Badge>
                    </div>
                </div>
            ))}
        </div>
    );
};

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ data, onChange, className, style }) => {
    const isMobile = useIsMobile();
    const [activeTab, setActiveTab] = useState(data.columns[0]?.id);
    const [draggedItem, setDraggedItem] = useState<{ card: KanbanCard; fromColumnId: string } | null>(null);
    const [addingToColumn, setAddingToColumn] = useState<string | null>(null);
    const [newCardTitle, setNewCardTitle] = useState('');
    const [collapsedColumns, setCollapsedColumns] = useState<string[]>([]);
    const [viewMode, setViewMode] = useState<'standard' | 'compact'>('standard');
    const [expandedColumns, setExpandedColumns] = useState<Record<string, boolean>>({});

    const toggleColumnCollapse = (columnId: string) => {
        setCollapsedColumns(prev => 
            prev.includes(columnId) ? prev.filter(id => id !== columnId) : [...prev, columnId]
        );
    };

     const toggleColumnExpansion = (columnId: string) => {
        setExpandedColumns(prev => ({
            ...prev,
            [columnId]: !prev[columnId],
        }));
    };

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, card: KanbanCard, fromColumnId: string) => {
        setDraggedItem({ card, fromColumnId });
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, toColumnId: string) => {
        e.preventDefault();
        if (!draggedItem) return;

        const { card, fromColumnId } = draggedItem;

        if (fromColumnId === toColumnId) return;

        const newColumns = [...data.columns];

        // Remove card from source column
        const fromColIndex = newColumns.findIndex(col => col.id === fromColumnId);
        if (fromColIndex === -1) return;

        const fromCards = [...newColumns[fromColIndex].cards];
        const cardIndex = fromCards.findIndex(c => c.id === card.id);
        if (cardIndex === -1) return;

        fromCards.splice(cardIndex, 1);
        newColumns[fromColIndex] = { ...newColumns[fromColIndex], cards: fromCards };

        // Add card to destination column
        const toColIndex = newColumns.findIndex(col => col.id === toColumnId);
        if (toColIndex === -1) return;

        const toCards = [...newColumns[toColIndex].cards, card];
        newColumns[toColIndex] = { ...newColumns[toColIndex], cards: toCards };

        onChange({ columns: newColumns });
        setDraggedItem(null);
    };

    const handleAddNewCard = (columnId: string) => {
        if (!newCardTitle.trim()) {
            setAddingToColumn(null);
            return;
        }

        const newCard: KanbanCard = {
            id: `card-${Date.now()}`,
            title: newCardTitle,
            description: '',
            difficulty: 'Easy'
        };

        const newColumns = data.columns.map(col => {
            if (col.id === columnId) {
                return {
                    ...col,
                    cards: [...col.cards, newCard]
                };
            }
            return col;
        });
        onChange({ columns: newColumns });
        
        setNewCardTitle('');
        setAddingToColumn(null);
    };

    const handleCardTitleChange = (cardId: string, columnId: string, newTitle: string) => {
        const newColumns = data.columns.map(col => {
            if (col.id === columnId) {
                return {
                    ...col,
                    cards: col.cards.map(card => card.id === cardId ? {...card, title: newTitle} : card)
                }
            }
            return col;
        });
        onChange({ columns: newColumns });
    }

    const COLLAPSE_THRESHOLD = 5;

    if (isMobile) {
        return (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-3">
                    {data.columns.map(col => (
                        <TabsTrigger key={col.id} value={col.id}>
                            {col.title} ({col.cards.length})
                        </TabsTrigger>
                    ))}
                </TabsList>
                {data.columns.map(col => (
                    <TabsContent key={col.id} value={col.id} className="mt-4">
                        <ScrollArea className="h-[60vh]">
                            <SingleColumnView column={col} onCardTitleChange={handleCardTitleChange} />
                        </ScrollArea>
                    </TabsContent>
                ))}
            </Tabs>
        )
    }

    return (
        <div className={cn("kanban-wrapper", className)} style={style}>
             <div className="kanban-controls">
                <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setViewMode(viewMode === 'standard' ? 'compact' : 'standard')}
                >
                    {viewMode === 'standard' ? <ChevronsRightLeft className="mr-2 h-4 w-4" /> : <ChevronsLeftRight className="mr-2 h-4 w-4" />}
                    {viewMode === 'standard' ? 'Compact View' : 'Standard View'}
                </Button>
            </div>
            <div className="kanban-board" data-view-mode={viewMode}>
                {data.columns.map(column => {
                    const isCollapsed = collapsedColumns.includes(column.id);
                    const isExpanded = expandedColumns[column.id];
                    const hiddenCount = column.cards.length - COLLAPSE_THRESHOLD;
                    const visibleCards = isExpanded ? column.cards : column.cards.slice(0, COLLAPSE_THRESHOLD);

                    return (
                        <div 
                            key={column.id} 
                            id={column.id}
                            className={cn("kanban-column", isCollapsed && "is-collapsed")}
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, column.id)}
                        >
                            <div className="kanban-column-header" onClick={() => toggleColumnCollapse(column.id)}>
                                <h3 className="kanban-column-title">
                                    {column.title} 
                                    <Badge variant="secondary" className="ml-2">{column.cards.length}</Badge>
                                </h3>
                                <ChevronDown className="kanban-collapse-icon" />
                            </div>
                           
                            {!isCollapsed && (
                                <>
                                    <div className="kanban-column-cards">
                                        {visibleCards.map(card => (
                                            <div 
                                                key={card.id} 
                                                className="kanban-card"
                                                draggable
                                                onDragStart={(e) => handleDragStart(e, card, column.id)}
                                            >
                                                <EditableCardTitle 
                                                    initialTitle={card.title} 
                                                    onSave={(newTitle) => handleCardTitleChange(card.id, column.id, newTitle)}
                                                />
                                                <p className="kanban-card-description">{card.description}</p>
                                                <div className="kanban-card-footer">
                                                    <Badge variant="outline" className={cn("text-xs", difficultyColors[card.difficulty])}>
                                                        {card.difficulty}
                                                    </Badge>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-auto pt-2">
                                        {!isExpanded && hiddenCount > 0 && (
                                            <Button variant="ghost" onClick={() => toggleColumnExpansion(column.id)} className="show-more-btn">
                                                <ChevronDown className="w-4 h-4 mr-2" />
                                                Show {hiddenCount} more
                                            </Button>
                                        )}
                                        {isExpanded && hiddenCount > 0 && (
                                            <Button variant="ghost" onClick={() => toggleColumnExpansion(column.id)} className="show-less-btn">
                                                <ChevronUp className="w-4 h-4 mr-2" />
                                                Show less
                                            </Button>
                                        )}
                                        {addingToColumn === column.id ? (
                                            <div className="space-y-2">
                                                <Input
                                                    placeholder="New card title..."
                                                    value={newCardTitle}
                                                    onChange={e => setNewCardTitle(e.target.value)}
                                                    onKeyDown={e => e.key === 'Enter' && handleAddNewCard(column.id)}
                                                    autoFocus
                                                    className="h-8"
                                                />
                                                <div className="flex items-center gap-2">
                                                    <Button size="sm" className="h-7" onClick={() => handleAddNewCard(column.id)}>Add</Button>
                                                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setAddingToColumn(null)}><X className="h-4 w-4" /></Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <Button variant="ghost" className="w-full justify-start text-sm h-8" onClick={() => { setAddingToColumn(column.id); setNewCardTitle('')}}>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Add a card
                                            </Button>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    );
};
