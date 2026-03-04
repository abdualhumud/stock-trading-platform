import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Alert } from '../types/alert'

interface AlertState {
  alerts: Alert[]
  addAlert: (alert: Omit<Alert, 'id' | 'createdAt' | 'status'>) => void
  removeAlert: (id: string) => void
  triggerAlert: (id: string) => void
  dismissAlert: (id: string) => void
}

export const useAlertStore = create<AlertState>()(
  persist(
    (set) => ({
      alerts: [],

      addAlert: (input) =>
        set(state => ({
          alerts: [
            ...state.alerts,
            { ...input, id: crypto.randomUUID(), createdAt: Date.now(), status: 'active' },
          ],
        })),

      removeAlert: (id) =>
        set(state => ({ alerts: state.alerts.filter(a => a.id !== id) })),

      triggerAlert: (id) =>
        set(state => ({
          alerts: state.alerts.map(a =>
            a.id === id ? { ...a, status: 'triggered', triggeredAt: Date.now() } : a,
          ),
        })),

      dismissAlert: (id) =>
        set(state => ({
          alerts: state.alerts.map(a =>
            a.id === id ? { ...a, status: 'dismissed' } : a,
          ),
        })),
    }),
    { name: 'alerts-v1' },
  ),
)
