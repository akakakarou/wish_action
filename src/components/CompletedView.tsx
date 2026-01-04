import { Item } from '../App';
import { format, parseISO, isToday, isYesterday, startOfDay } from 'date-fns';
import { ja } from 'date-fns/locale';

interface CompletedViewProps {
  items: Item[];
}

export function CompletedView({ items }: CompletedViewProps) {
  const completedItems = items.filter(item => item.context === 'completed' && item.completed_at);

  // Group items by date
  const groupedByDate = completedItems.reduce((acc, item) => {
    if (!item.completed_at) return acc;
    
    const date = format(startOfDay(parseISO(item.completed_at)), 'yyyy-MM-dd');
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(item);
    return acc;
  }, {} as Record<string, Item[]>);

  // Sort dates in descending order (most recent first)
  const sortedDates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));

  const getDateLabel = (dateString: string) => {
    const date = parseISO(dateString);
    
    if (isToday(date)) {
      return '今日';
    } else if (isYesterday(date)) {
      return '昨日';
    } else {
      return format(date, 'M月d日 (E)', { locale: ja });
    }
  };

  if (completedItems.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500 mb-2">
          まだ完了したタスクはありません
        </p>
        <p className="text-gray-400 text-sm">
          今日のタスクを完了すると、ここに表示されます
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h2 className="text-gray-900">やったこと</h2>

      {sortedDates.map(dateString => {
        const dateItems = groupedByDate[dateString];
        
        return (
          <div key={dateString} className="space-y-3">
            <div className="flex items-center gap-3">
              <h3 className="text-gray-700">
                {getDateLabel(dateString)}
              </h3>
              <div className="flex-1 h-px bg-gray-200"></div>
              <span className="text-gray-400 text-sm">
                {dateItems.length}件
              </span>
            </div>

            <div className="space-y-2">
              {dateItems.map(item => (
                <div
                  key={item.id}
                  className="bg-white border border-gray-200 rounded-lg px-4 py-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                      <svg
                        className="w-3 h-3 text-green-600"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path d="M5 13l4 4L19 7"></path>
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-700">{item.title}</p>
                      {item.completed_at && (
                        <p className="text-gray-400 text-sm mt-1">
                          {format(parseISO(item.completed_at), 'HH:mm')}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
