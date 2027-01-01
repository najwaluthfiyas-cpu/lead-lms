import { useEffect, useState } from 'react';
import { authFetch } from '@/src/lib/firebase';
import type { EmployeeHomeDashboardData } from '@/src/shared/types';

export async function readEmployee<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await authFetch('/api/employee/' + path, { signal });
  if (!response.ok) throw new Error();
  return response.json();
}

export async function dashboardFor(userId: number, signal: AbortSignal) {
  const { dashboard } = await readEmployee<{ dashboard: EmployeeHomeDashboardData }>('home-dashboard', signal);
  if (dashboard?.userId !== userId || !Array.isArray(dashboard.gamification?.level?.milestones) ||
      !Array.isArray(dashboard.gamification.streak?.recentWeeks) || !dashboard.snapshot ||
      !Array.isArray(dashboard.continueLearning) || !Array.isArray(dashboard.recommendedLearning) ||
      !Array.isArray(dashboard.recommendedResources) || !Array.isArray(dashboard.newLearningContent)) throw new Error();
  return dashboard;
}

export function useEmployeeData<T>(userId: number, load: (id: number, signal: AbortSignal) => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ userId: number; data?: T }>();
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    load(userId, signal).then(data => {
      if (!signal.aborted) setResult({ userId, data });
    }).catch(() => {
      if (!signal.aborted) setResult({ userId });
    });
    return () => controller.abort();
  }, [attempt, userId, load]);
  const current = result?.userId === userId ? result : undefined;
  return {
    data: current?.data, failed: !!current && !current.data,
    retry() { setResult(undefined); setAttempt(value => value + 1); },
  };
}
