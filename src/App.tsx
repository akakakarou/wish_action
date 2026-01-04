import { useState, useEffect } from 'react';
import { WishlistView } from './components/WishlistView';
import { TodayView } from './components/TodayView';
import { CompletedView } from './components/CompletedView';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

export interface Item {
  id: string;
  title: string;
  parent_id: string | null;
  children_ids: string[];
  order: number;
  context: 'wishlist' | 'today_action' | 'completed';
  is_anchor?: boolean; // 今日の軸
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export default function App() {
  const [items, setItems] = useState<Item[]>([]);
  const [activeView, setActiveView] = useState<'today' | 'completed'>('today');
  const [showWishlist, setShowWishlist] = useState(false);

  // Load data from localStorage
  useEffect(() => {
    const savedItems = localStorage.getItem('items');

    if (savedItems) {
      setItems(JSON.parse(savedItems));
    } else {
      // Initialize with sample data
      const sampleItems: Item[] = [
        {
          id: '1',
          title: '事業を前に進める',
          parent_id: null,
          children_ids: ['1-1', '1-2', '1-3'],
          order: 0,
          context: 'wishlist',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: '1-1',
          title: '競合3社調べる',
          parent_id: '1',
          children_ids: [],
          order: 0,
          context: 'wishlist',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: '1-2',
          title: '仮LPのコピーを書く',
          parent_id: '1',
          children_ids: [],
          order: 1,
          context: 'wishlist',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: '1-3',
          title: '営業1社に連絡',
          parent_id: '1',
          children_ids: [],
          order: 2,
          context: 'wishlist',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ];
      setItems(sampleItems);
    }
  }, []);

  // Save to localStorage whenever items change
  useEffect(() => {
    if (items.length > 0) {
      localStorage.setItem('items', JSON.stringify(items));
    }
  }, [items]);

  const addItemToToday = (itemId: string, isAnchor: boolean = false) => {
    setItems(prevItems =>
      prevItems.map(item =>
        item.id === itemId
          ? {
              ...item,
              context: 'today_action',
              is_anchor: isAnchor,
              updated_at: new Date().toISOString(),
            }
          : item
      )
    );
  };

  const removeItemFromToday = (itemId: string) => {
    setItems(prevItems =>
      prevItems.map(item =>
        item.id === itemId
          ? {
              ...item,
              context: 'wishlist',
              is_anchor: false,
              updated_at: new Date().toISOString(),
            }
          : item
      )
    );
  };

  const completeItem = (itemId: string) => {
    setItems(prevItems =>
      prevItems.map(item =>
        item.id === itemId
          ? {
              ...item,
              context: 'completed',
              is_anchor: false,
              completed_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            }
          : item
      )
    );
  };

  const updateItemOrder = (itemId: string, newOrder: number) => {
    setItems(prevItems =>
      prevItems.map(item =>
        item.id === itemId
          ? {
              ...item,
              order: newOrder,
              updated_at: new Date().toISOString(),
            }
          : item
      )
    );
  };

  const setItemAsAnchor = (itemId: string) => {
    setItems(prevItems =>
      prevItems.map(item => ({
        ...item,
        is_anchor: item.id === itemId,
        updated_at: new Date().toISOString(),
      }))
    );
  };

  const addNewItem = (title: string, parentId: string | null = null) => {
    const newItem: Item = {
      id: Date.now().toString(),
      title,
      parent_id: parentId,
      children_ids: [],
      order: items.filter(i => i.parent_id === parentId).length,
      context: 'wishlist',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setItems(prevItems => {
      const updated = [...prevItems, newItem];
      
      // Update parent's children_ids if this is a child
      if (parentId) {
        return updated.map(item =>
          item.id === parentId
            ? {
                ...item,
                children_ids: [...item.children_ids, newItem.id],
                updated_at: new Date().toISOString(),
              }
            : item
        );
      }
      
      return updated;
    });
  };

  const deleteItem = (itemId: string) => {
    setItems(prevItems => {
      const item = prevItems.find(i => i.id === itemId);
      if (!item) return prevItems;

      // Remove from parent's children_ids
      const updated = prevItems.filter(i => i.id !== itemId);
      
      if (item.parent_id) {
        return updated.map(i =>
          i.id === item.parent_id
            ? {
                ...i,
                children_ids: i.children_ids.filter(cid => cid !== itemId),
                updated_at: new Date().toISOString(),
              }
            : i
        );
      }
      
      return updated;
    });
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto py-8 px-4">
          {/* Navigation */}
          <div className="flex gap-4 mb-8 border-b border-gray-200">
            <button
              onClick={() => {
                setActiveView('today');
                setShowWishlist(false);
              }}
              className={`pb-3 px-2 transition-colors ${
                activeView === 'today' && !showWishlist
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              今日
            </button>
            <button
              onClick={() => {
                setActiveView('completed');
                setShowWishlist(false);
              }}
              className={`pb-3 px-2 transition-colors ${
                activeView === 'completed' && !showWishlist
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              やったこと
            </button>
          </div>

          {/* Main Content */}
          {showWishlist ? (
            <WishlistView
              items={items}
              onAddToToday={addItemToToday}
              onAddNewItem={addNewItem}
              onDeleteItem={deleteItem}
              onUpdateItemOrder={updateItemOrder}
              onClose={() => setShowWishlist(false)}
            />
          ) : activeView === 'today' ? (
            <TodayView
              items={items}
              onRemoveItem={removeItemFromToday}
              onCompleteItem={completeItem}
              onUpdateOrder={updateItemOrder}
              onSetAnchor={setItemAsAnchor}
              onOpenWishlist={() => setShowWishlist(true)}
              onAddNewItem={addNewItem}
            />
          ) : (
            <CompletedView items={items} />
          )}
        </div>
      </div>
    </DndProvider>
  );
}