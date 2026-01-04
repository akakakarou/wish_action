import { useState } from 'react';
import { Item } from '../App';
import { ChevronDown, ChevronRight, Plus, Trash2, Check, X, GripVertical } from 'lucide-react';
import { useDrag, useDrop } from 'react-dnd';

interface WishlistViewProps {
  items: Item[];
  onAddToToday: (id: string, isAnchor: boolean) => void;
  onAddNewItem: (title: string, parentId: string | null) => void;
  onDeleteItem: (id: string) => void;
  onUpdateItemOrder: (itemId: string, newOrder: number) => void;
  onClose: () => void;
}

interface DraggableGroupProps {
  parent: Item;
  children: Item[];
  allItems: Item[];
  onAddToToday: (id: string, isAnchor: boolean) => void;
  onAddNewChild: (parentId: string) => void;
  onDeleteItem: (id: string) => void;
  onMoveChild: (childId: string, fromIndex: number, toIndex: number) => void;
  index: number;
  onMoveGroup: (fromIndex: number, toIndex: number) => void;
}

interface DraggableChildProps {
  child: Item;
  index: number;
  isInToday: boolean;
  onAddToToday: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onMove: (fromIndex: number, toIndex: number) => void;
}

function DraggableChild({
  child,
  index,
  isInToday,
  onAddToToday,
  onDeleteItem,
  onMove,
}: DraggableChildProps) {
  const [{ isDragging }, drag] = useDrag({
    type: 'CHILD_ITEM',
    item: { index, id: child.id },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: 'CHILD_ITEM',
    hover: (draggedItem: { index: number }) => {
      if (draggedItem.index !== index) {
        onMove(draggedItem.index, index);
        draggedItem.index = index;
      }
    },
  });

  return (
    <div ref={(node) => drag(drop(node))}>
      <div
        className={`flex items-center gap-2 group/child ${
          isDragging ? 'opacity-50' : ''
        }`}
      >
        <div className="cursor-move opacity-0 group-hover/child:opacity-100 transition-opacity">
          <GripVertical className="w-4 h-4 text-gray-400" />
        </div>
        <div className="flex-1 px-3 py-2 bg-gray-50 rounded border border-gray-100">
          <p className="text-gray-800">├─ {child.title}</p>
        </div>
        
        {!isInToday && (
          <button
            onClick={() => onAddToToday(child.id)}
            className="px-3 py-1.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all opacity-0 group-hover/child:opacity-100 text-sm"
          >
            今日
          </button>
        )}
        
        {isInToday && (
          <div className="flex items-center gap-1 text-green-600 text-sm">
            <Check className="w-4 h-4" />
            <span>選択中</span>
          </div>
        )}

        <button
          onClick={() => onDeleteItem(child.id)}
          className="p-2 hover:bg-gray-100 rounded transition-all opacity-0 group-hover/child:opacity-100"
        >
          <Trash2 className="w-4 h-4 text-gray-400" />
        </button>
      </div>
    </div>
  );
}

function DraggableGroup({
  parent,
  children,
  allItems,
  onAddToToday,
  onAddNewChild,
  onDeleteItem,
  onMoveChild,
  index,
  onMoveGroup,
}: DraggableGroupProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showAnchorPrompt, setShowAnchorPrompt] = useState<string | null>(null);
  const [localChildren, setLocalChildren] = useState(children);

  const [{ isDragging }, drag] = useDrag({
    type: 'GROUP_ITEM',
    item: { index, id: parent.id },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: 'GROUP_ITEM',
    hover: (draggedItem: { index: number }) => {
      if (draggedItem.index !== index) {
        onMoveGroup(draggedItem.index, index);
        draggedItem.index = index;
      }
    },
  });

  const handleAddToToday = (itemId: string) => {
    setShowAnchorPrompt(itemId);
  };

  const confirmAddToToday = (itemId: string, isAnchor: boolean) => {
    onAddToToday(itemId, isAnchor);
    setShowAnchorPrompt(null);
  };

  const handleMoveChild = (fromIndex: number, toIndex: number) => {
    const updated = [...localChildren];
    const [movedItem] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, movedItem);
    setLocalChildren(updated);
    
    // Update order for the moved child
    const childId = movedItem.id;
    onMoveChild(childId, fromIndex, toIndex);
  };

  return (
    <div ref={(node) => drag(drop(node))}>
      <div className={`bg-white border border-gray-200 rounded-lg overflow-hidden ${isDragging ? 'opacity-50' : ''}`}>
        {/* Parent */}
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between group">
          <div className="flex items-center gap-2 flex-1">
            <div className="cursor-move opacity-0 group-hover:opacity-100 transition-opacity">
              <GripVertical className="w-4 h-4 text-gray-400" />
            </div>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-2 flex-1"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-400" />
              )}
              <span className="text-gray-700">📌 {parent.title}</span>
            </button>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => onAddNewChild(parent.id)}
              className="p-1.5 hover:bg-gray-200 rounded transition-all opacity-0 group-hover:opacity-100"
            >
              <Plus className="w-4 h-4 text-gray-500" />
            </button>
            <button
              onClick={() => onDeleteItem(parent.id)}
              className="p-1.5 hover:bg-gray-200 rounded transition-all opacity-0 group-hover:opacity-100"
            >
              <Trash2 className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Children */}
        {isExpanded && (
          <div className="p-3 space-y-2">
            {localChildren.map((child, idx) => {
              const isInToday = child.context === 'today_action';
              
              return (
                <DraggableChild
                  key={child.id}
                  child={child}
                  index={idx}
                  isInToday={isInToday}
                  onAddToToday={handleAddToToday}
                  onDeleteItem={onDeleteItem}
                  onMove={handleMoveChild}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Anchor Prompt Modal */}
      {showAnchorPrompt && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-xl">
            <p className="text-gray-900 mb-4">今日のアクションに追加</p>
            <p className="text-gray-600 mb-6 text-sm">
              今日の軸にしますか？
            </p>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => confirmAddToToday(showAnchorPrompt, true)}
                className="w-full px-4 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                軸にして追加
              </button>
              <button
                onClick={() => confirmAddToToday(showAnchorPrompt, false)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                通常のアクションとして追加
              </button>
              <button
                onClick={() => setShowAnchorPrompt(null)}
                className="w-full px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors text-sm"
              >
                キャンセル
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function WishlistView({
  items,
  onAddToToday,
  onAddNewItem,
  onDeleteItem,
  onUpdateItemOrder,
  onClose,
}: WishlistViewProps) {
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newParentTitle, setNewParentTitle] = useState('');
  const [showAddItem, setShowAddItem] = useState(false);
  const [showAddParent, setShowAddParent] = useState(false);
  const [addChildToParent, setAddChildToParent] = useState<string | null>(null);
  const [newChildTitle, setNewChildTitle] = useState('');

  const wishlistItems = items.filter(item => item.context === 'wishlist' || item.context === 'today_action');
  
  // Group items by parent
  const parents = wishlistItems.filter(item => item.parent_id === null && item.children_ids.length > 0);
  const [localParents, setLocalParents] = useState(parents.sort((a, b) => a.order - b.order));

  const orphans = wishlistItems.filter(item => item.parent_id === null && item.children_ids.length === 0);

  const handleAddItem = () => {
    if (newItemTitle.trim()) {
      onAddNewItem(newItemTitle.trim(), null);
      setNewItemTitle('');
      setShowAddItem(false);
    }
  };

  const handleAddParent = () => {
    if (newParentTitle.trim()) {
      onAddNewItem(newParentTitle.trim(), null);
      setNewParentTitle('');
      setShowAddParent(false);
    }
  };

  const handleAddChild = (parentId: string) => {
    setAddChildToParent(parentId);
  };

  const confirmAddChild = () => {
    if (newChildTitle.trim() && addChildToParent) {
      onAddNewItem(newChildTitle.trim(), addChildToParent);
      setNewChildTitle('');
      setAddChildToParent(null);
    }
  };

  const handleMoveGroup = (fromIndex: number, toIndex: number) => {
    const updated = [...localParents];
    const [movedItem] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, movedItem);
    setLocalParents(updated);
    
    // Update order in parent
    updated.forEach((item, idx) => {
      onUpdateItemOrder(item.id, idx);
    });
  };

  const handleMoveChild = (childId: string, fromIndex: number, toIndex: number) => {
    // Update order for the specific child
    onUpdateItemOrder(childId, toIndex);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-gray-900">ウィッシュリスト</h2>
        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setShowAddItem(true)}
          className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          + アクション
        </button>
        <button
          onClick={() => setShowAddParent(true)}
          className="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          + グループ
        </button>
      </div>

      {/* Add Item Form */}
      {showAddItem && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <input
            type="text"
            value={newItemTitle}
            onChange={(e) => setNewItemTitle(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddItem()}
            placeholder="アクションのタイトル"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-3"
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={handleAddItem}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
            >
              追加
            </button>
            <button
              onClick={() => {
                setShowAddItem(false);
                setNewItemTitle('');
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
            >
              キャンセル
            </button>
          </div>
        </div>
      )}

      {/* Add Parent Form */}
      {showAddParent && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <input
            type="text"
            value={newParentTitle}
            onChange={(e) => setNewParentTitle(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddParent()}
            placeholder="グループのタイトル（例：事業を前に進める）"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-3"
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={handleAddParent}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
            >
              追加
            </button>
            <button
              onClick={() => {
                setShowAddParent(false);
                setNewParentTitle('');
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
            >
              キャンセル
            </button>
          </div>
        </div>
      )}

      {/* Add Child Modal */}
      {addChildToParent && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-xl">
            <p className="text-gray-900 mb-4">新しいアクションを追加</p>
            <input
              type="text"
              value={newChildTitle}
              onChange={(e) => setNewChildTitle(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && confirmAddChild()}
              placeholder="アクションのタイトル"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4"
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setAddChildToParent(null);
                  setNewChildTitle('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                キャンセル
              </button>
              <button
                onClick={confirmAddChild}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                追加
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {/* Parent groups with children */}
        {localParents.map((parent, index) => {
          const children = wishlistItems.filter(item => item.parent_id === parent.id).sort((a, b) => a.order - b.order);
          return (
            <DraggableGroup
              key={parent.id}
              parent={parent}
              children={children}
              allItems={wishlistItems}
              onAddToToday={onAddToToday}
              onAddNewChild={handleAddChild}
              onDeleteItem={onDeleteItem}
              onMoveChild={handleMoveChild}
              index={index}
              onMoveGroup={handleMoveGroup}
            />
          );
        })}

        {/* Orphan items */}
        {orphans.length > 0 && (
          <div className="space-y-2">
            {orphans.map(child => {
              const isInToday = child.context === 'today_action';

              return (
                <div key={child.id} className="flex items-center gap-2 group">
                  <div className="flex-1 bg-white border border-gray-200 rounded-lg px-4 py-2.5">
                    <p className="text-gray-900">{child.title}</p>
                  </div>
                  
                  {!isInToday && (
                    <button
                      onClick={() => {
                        const itemId = child.id;
                        // Show anchor prompt
                        onAddToToday(itemId, false);
                      }}
                      className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all opacity-0 group-hover:opacity-100 text-sm"
                    >
                      今日
                    </button>
                  )}
                  
                  {isInToday && (
                    <div className="flex items-center gap-1 text-green-600 text-sm">
                      <Check className="w-4 h-4" />
                      <span>選択中</span>
                    </div>
                  )}

                  <button
                    onClick={() => onDeleteItem(child.id)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-4 h-4 text-gray-400" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {wishlistItems.length === 0 && (
        <div className="text-center py-16">
          <p className="text-gray-500 mb-4">
            ウィッシュリストが空です
          </p>
          <p className="text-gray-400 text-sm">
            いつかやりたいことを追加してみましょう
          </p>
        </div>
      )}
    </div>
  );
}
