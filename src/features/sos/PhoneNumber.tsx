import { useState } from 'react'
import { Pencil, Phone } from 'lucide-react'
import { toast } from 'sonner'
import { TextInput } from '../../components/Fields'
import { useMyPhone, useSavePhone } from './sosApi'

const NIGERIAN_NUMBER = /^(\+234|0)[789]\d{9}$/

export function PhoneNumber() {
  const phone = useMyPhone()
  const savePhone = useSavePhone()
  const [isEditing, setIsEditing] = useState(false)
  const [typed, setTyped] = useState('')
  const [error, setError] = useState<string>()

  if (phone.data === undefined) return null

  if (phone.data && !isEditing) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-white px-4 py-3 shadow-sm shadow-ink/5">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Phone size={16} aria-hidden />
          </span>
          <div>
            <p className="text-xs font-medium tracking-wide text-ink/55 uppercase">
              NYSC will call you on
            </p>
            <p className="mt-0.5 font-semibold tabular-nums">{phone.data}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setTyped(phone.data ?? '')
            setIsEditing(true)
          }}
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-ink/15 bg-white px-3 text-sm font-semibold text-ink transition-colors hover:border-primary hover:bg-primary/4 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
        >
          <Pencil size={14} aria-hidden /> Change
        </button>
      </div>
    )
  }

  async function handleSave() {
    const number = typed.replace(/\s/g, '')
    if (!NIGERIAN_NUMBER.test(number)) {
      setError('Enter a Nigerian number, like 08031234567.')
      return
    }
    try {
      await savePhone.mutateAsync(number)
      toast.success('Your number was saved')
      setError(undefined)
      setIsEditing(false)
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Could not save. Try again.',
      )
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void handleSave()
      }}
      className="max-w-md"
    >
      <TextInput
        name="phone"
        label="Your phone number, so NYSC can call you"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        placeholder="08031234567"
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        error={error}
      />
      <button
        type="submit"
        disabled={savePhone.isPending}
        className="mt-4 inline-flex min-h-10 cursor-pointer items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
      >
        {savePhone.isPending ? 'Saving…' : 'Save number'}
      </button>
    </form>
  )
}