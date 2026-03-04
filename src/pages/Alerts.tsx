import { useAlertStore } from '../store/alertStore'
import { AlertCreateModal } from '../components/alerts/AlertCreateModal'
import { useUIStore } from '../store/uiStore'
import { Card } from '../components/shared/Card'
import { fmtDate } from '../lib/utils/format'
import { BellRing, BellOff, Trash2, Plus, Bell } from 'lucide-react'
import { useState } from 'react'

export function Alerts() {
  const { alerts, removeAlert, dismissAlert } = useAlertStore()
  const { openAlertModal, alertModalOpen }    = useUIStore()
  const [symbol, setSymbol] = useState('AAPL')

  const active    = alerts.filter(a => a.status === 'active')
  const triggered = alerts.filter(a => a.status === 'triggered')
  const dismissed = alerts.filter(a => a.status === 'dismissed')

  function requestNotificationPermission() {
    if ('Notification' in window) Notification.requestPermission()
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Alerts</h1>
          <p className="text-xs text-slate-500 mt-0.5">Price and pattern alert triggers</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={requestNotificationPermission} className="btn-ghost text-xs gap-1.5">
            <Bell size={13} /> Enable Notifications
          </button>
          <div className="flex items-center gap-1.5">
            <input
              value={symbol}
              onChange={e => setSymbol(e.target.value.toUpperCase())}
              className="input w-24 text-xs uppercase py-1.5"
              placeholder="Ticker"
            />
            <button
              onClick={() => openAlertModal(symbol)}
              className="btn-primary text-xs gap-1.5"
            >
              <Plus size={13} /> New Alert
            </button>
          </div>
        </div>
      </div>

      {/* Triggered alerts (urgent) */}
      {triggered.length > 0 && (
        <Card title={`Triggered (${triggered.length})`}>
          <div className="space-y-2">
            {triggered.map(a => (
              <div key={a.id} className="flex items-center justify-between p-3 bg-bear/10 border border-bear/20 rounded-lg">
                <div>
                  <div className="flex items-center gap-2">
                    <BellRing size={14} className="text-bear" />
                    <span className="font-mono font-bold text-sm text-slate-100">{a.symbol}</span>
                    <span className="badge-bear text-xs">TRIGGERED</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{a.message}</p>
                  {a.triggeredAt && <p className="text-xs text-slate-600 mt-0.5">{fmtDate(a.triggeredAt / 1000)}</p>}
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => dismissAlert(a.id)} className="btn-ghost text-xs py-1 px-2">Dismiss</button>
                  <button onClick={() => removeAlert(a.id)} className="btn-ghost text-xs py-1 px-2 text-bear"><Trash2 size={12} /></button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Active alerts */}
      <Card title={`Active Alerts (${active.length})`}>
        {active.length === 0 ? (
          <div className="py-8 text-center">
            <BellOff size={28} className="text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">No active alerts.</p>
            <p className="text-xs text-slate-600 mt-1">Enter a ticker above and click "New Alert".</p>
          </div>
        ) : (
          <div className="space-y-2">
            {active.map(a => (
              <div key={a.id} className="flex items-center justify-between p-3 bg-surface-200 rounded-lg">
                <div>
                  <div className="flex items-center gap-2">
                    <BellRing size={13} className="text-accent" />
                    <span className="font-mono font-bold text-sm text-slate-100">{a.symbol}</span>
                    <span className="badge-accent text-xs">ACTIVE</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{a.message}</p>
                  <p className="text-xs text-slate-600 mt-0.5">Created {fmtDate(a.createdAt / 1000)}</p>
                </div>
                <button onClick={() => removeAlert(a.id)} className="btn-ghost text-xs py-1 px-2 text-bear">
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Dismissed */}
      {dismissed.length > 0 && (
        <details className="cursor-pointer">
          <summary className="text-xs text-slate-500 hover:text-slate-300 transition-colors select-none">
            {dismissed.length} dismissed alerts
          </summary>
          <div className="mt-2 space-y-2">
            {dismissed.map(a => (
              <div key={a.id} className="flex items-center justify-between p-3 bg-surface-200 rounded-lg opacity-50">
                <div>
                  <span className="font-mono text-sm text-slate-400">{a.symbol}</span>
                  <p className="text-xs text-slate-600 mt-0.5">{a.message}</p>
                </div>
                <button onClick={() => removeAlert(a.id)} className="btn-ghost text-xs"><Trash2 size={12} /></button>
              </div>
            ))}
          </div>
        </details>
      )}

      {alertModalOpen && <AlertCreateModal />}
    </div>
  )
}
