import { useState } from 'react'
import { Modal } from '../shared/Modal'
import { useUIStore } from '../../store/uiStore'
import { useAlertStore } from '../../store/alertStore'
import type { AlertType } from '../../types/alert'

const TYPES: { value: AlertType; label: string }[] = [
  { value: 'price_above',       label: 'Price Above'        },
  { value: 'price_below',       label: 'Price Below'        },
  { value: 'change_pct_above',  label: '% Gain Above'       },
  { value: 'change_pct_below',  label: '% Drop Below'       },
]

export function AlertCreateModal() {
  const { alertModalOpen, alertModalSymbol, closeAlertModal } = useUIStore()
  const { addAlert } = useAlertStore()

  const [type, setType]   = useState<AlertType>('price_above')
  const [value, setValue] = useState('')

  function buildMessage() {
    const v = Number(value)
    switch (type) {
      case 'price_above': return `${alertModalSymbol} crossed above $${v}`
      case 'price_below': return `${alertModalSymbol} dropped below $${v}`
      case 'change_pct_above': return `${alertModalSymbol} gained more than ${v}%`
      case 'change_pct_below': return `${alertModalSymbol} dropped more than ${v}%`
      default: return `Alert triggered for ${alertModalSymbol}`
    }
  }

  function submit() {
    const v = Number(value)
    if (!v) return
    addAlert({
      symbol:      alertModalSymbol,
      companyName: alertModalSymbol,
      type,
      value:       v,
      message:     buildMessage(),
    })
    closeAlertModal()
    setValue('')
  }

  const placeholder = type.includes('pct') ? 'e.g. 5 (for 5%)' : 'e.g. 200.00'

  return (
    <Modal open={alertModalOpen} onClose={closeAlertModal} title={`Create Alert — ${alertModalSymbol}`}>
      <div className="space-y-4">
        <div>
          <label className="stat-label block mb-1.5">Alert Type</label>
          <select
            value={type}
            onChange={e => setType(e.target.value as AlertType)}
            className="input"
          >
            {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>

        <div>
          <label className="stat-label block mb-1.5">
            {type.includes('pct') ? 'Percentage (%)' : 'Price ($)'}
          </label>
          <input
            type="number" step="any"
            value={value}
            onChange={e => setValue(e.target.value)}
            className="input"
            placeholder={placeholder}
          />
        </div>

        {value && (
          <div className="p-3 bg-surface-200 rounded-lg text-sm text-slate-300">
            🔔 {buildMessage()}
          </div>
        )}

        <button
          onClick={submit}
          disabled={!value || !Number(value)}
          className="btn-primary w-full py-2 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Create Alert
        </button>

        <p className="text-xs text-slate-600 text-center">
          Alerts trigger browser notifications while the app is open.
        </p>
      </div>
    </Modal>
  )
}
