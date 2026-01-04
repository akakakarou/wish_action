import { Item } from '../App';
import { useDrag, useDrop } from 'react-dnd';
import { X, Anchor, Check, List } from 'lucide-react';
import { useState, useEffect } from 'react';

interface TodayViewProps {
  items: Item[];
  onRemoveItem: (id: string) => void;
  onCompleteItem: (id: string) => void;
  onUpdateOrder: (id: string, newOrder: number) => void;
  onSetAnchor: (id: string) => void;
  onOpenWishlist: () => void;
  onAddNewItem: (title: string, parentId: string | null) => void;
}

interface DraggableActionItemProps {
  item: Item;
  index: number;
  onRemove: (id: string) => void;
  onComplete: (id: string) => void;
  onMove: (fromIndex: number, toIndex: number) => void;
  onSetAnchor: (id: string) => void;
}

function DraggableActionItem({
  item,
  index,
  onRemove,
  onComplete,
  onMove,
  onSetAnchor,
}: DraggableActionItemProps) {
  const [showAnchorPrompt, setShowAnchorPrompt] = useState(false);

  const [{ isDragging }, drag] = useDrag({
    type: 'ACTION_ITEM',
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: 'ACTION_ITEM',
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
        className={`bg-white rounded-lg px-4 py-3 transition-all cursor-move group hover:shadow-md ${
          isDragging ? 'opacity-50' : ''
        } ${item.is_anchor ? 'border-2 border-blue-400 shadow-sm' : 'border border-gray-200'}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <p className={item.is_anchor ? 'text-blue-900' : 'text-gray-900'}>
              {item.title}
            </p>
          </div>
          
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onComplete(item.id)}
              className="p-1.5 hover:bg-green-50 rounded transition-colors"
              title="完了"
            >
              <Check className="w-4 h-4 text-green-600" />
            </button>
            {!item.is_anchor && (
              <button
                onClick={() => setShowAnchorPrompt(true)}
                className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                title="今日の軸にする"
              >
                <Anchor className="w-4 h-4 text-gray-400" />
              </button>
            )}
            <button
              onClick={() => onRemove(item.id)}
              className="p-1.5 hover:bg-gray-100 rounded transition-colors"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>

        {item.is_anchor && (
          <div className="flex items-center gap-1 mt-2 text-blue-600">
            <Anchor className="w-3 h-3" />
            <span className="text-xs">今日の軸</span>
          </div>
        )}
      </div>

      {showAnchorPrompt && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-xl">
            <p className="text-gray-900 mb-4">今日の軸にする？</p>
            <p className="text-gray-600 mb-6 text-sm">
              一番上に配置されます
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowAnchorPrompt(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                キャンセル
              </button>
              <button
                onClick={() => {
                  onSetAnchor(item.id);
                  setShowAnchorPrompt(false);
                }}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                軸にする
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function TodayView({
  items,
  onRemoveItem,
  onCompleteItem,
  onUpdateOrder,
  onSetAnchor,
  onOpenWishlist,
  onAddNewItem,
}: TodayViewProps) {
  const [newItemTitle, setNewItemTitle] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const todayItems = items
    .filter(item => item.context === 'today_action')
    .sort((a, b) => {
      if (a.is_anchor) return -1;
      if (b.is_anchor) return 1;
      return a.order - b.order;
    });

  const [localItems, setLocalItems] = useState(todayItems);

  useEffect(() => {
    setLocalItems(todayItems);
  }, [items]);

  const moveItem = (fromIndex: number, toIndex: number) => {
    const updated = [...localItems];
    const [movedItem] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, movedItem);
    
    setLocalItems(updated);
    
    // Update order in parent
    updated.forEach((item, idx) => {
      if (!item.is_anchor) {
        onUpdateOrder(item.id, idx);
      }
    });
  };

  const handleSetAnchor = (itemId: string) => {
    onSetAnchor(itemId);
  };

  const handleAddNewItem = () => {
    if (newItemTitle.trim()) {
      onAddNewItem(newItemTitle.trim(), null);
      setNewItemTitle('');
      setShowAddForm(false);
    }
  };

  if (todayItems.length === 0) {
    return (
      <div className="space-y-6">
        <div className="text-center py-16">
          <div className="max-w-md mx-auto space-y-6">
            <div className="space-y-2">
              <h2 className="text-gray-900">
                今日は何ができると
              </h2>
              <h2 className="text-gray-900">
                最高の1日になる？
              </h2>
            </div>
            
            <p className="text-gray-500 text-sm">
              まだアクションは選ばれていません
            </p>

            <div className="flex flex-col gap-3 max-w-xs mx-auto">
              <button
                onClick={() => setShowAddForm(true)}
                className="w-full px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                + 新しいタスク
              </button>
              <button
                onClick={onOpenWishlist}
                className="w-full px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
              >
                <List className="w-4 h-4" />
                ウィッシュリスト
              </button>
            </div>
          </div>
        </div>

        {showAddForm && (
          <div className="max-w-md mx-auto bg-blue-50 border border-blue-200 rounded-lg p-4">
            <input
              type="text"
              value={newItemTitle}
              onChange={(e) => setNewItemTitle(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddNewItem()}
              placeholder="タスクのタイトル"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-3"
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={handleAddNewItem}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
              >
                追加
              </button>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setNewItemTitle('');
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
              >
                キャンセル
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-gray-900">今日のアクション</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="text-sm px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            + タスク
          </button>
          <button
            onClick={onOpenWishlist}
            className="text-sm px-3 py-1.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-1"
          >
            <List className="w-3.5 h-3.5" />
            ウィッシュリスト
          </button>
        </div>
      </div>

      {showAddForm && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <input
            type="text"
            value={newItemTitle}
            onChange={(e) => setNewItemTitle(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddNewItem()}
            placeholder="タスクのタイトル"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-3"
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={handleAddNewItem}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
            >
              追加
            </button>
            <button
              onClick={() => {
                setShowAddForm(false);
                setNewItemTitle('');
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
            >
              キャンセル
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {localItems.map((item, index) => (
          <DraggableActionItem
            key={item.id}
            item={item}
            index={index}
            onRemove={onRemoveItem}
            onComplete={onCompleteItem}
            onMove={moveItem}
            onSetAnchor={handleSetAnchor}
          />
        ))}
      </div>

      <div className="pt-6 border-t border-gray-200">
        <p className="text-center text-gray-600 text-sm">
          この数で、今日はいけそう？
        </p>
      </div>
    </div>
  );
}
