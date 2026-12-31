import type { HomeNotificationItem } from '../shared/types';

export function notificationGroups(items: HomeNotificationItem[], now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const monday = new Date(today);
  monday.setDate(today.getDate() - (today.getDay() + 6) % 7);

  const groups = ['Hari ini', 'Minggu ini', 'Lebih lama'].map(label => ({
    label, items: [] as HomeNotificationItem[],
  }));
  const timestamp = (item: HomeNotificationItem) => Date.parse(item.createdAt) || 0;
  for (const item of [...items].sort((a, b) => timestamp(b) - timestamp(a))) {
    const time = timestamp(item);
    const index = time >= today.getTime() ? 0 : time >= monday.getTime() ? 1 : 2;
    groups[index].items.push(item);
  }
  return groups.filter(group => group.items.length);
}
