'use client'

import { useState, type ChangeEvent } from 'react'
import { ImagePlusIcon, XIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
const MAX_BYTES = 5 * 1024 * 1024

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`))
    reader.readAsDataURL(file)
  })
}

interface Props {
  label: string
  value: string[]
  onChange: (images: string[]) => void
  max?: number
  multiple?: boolean
  hint?: string
  error?: string
  disabled?: boolean
}

export default function ImageUploadField({
  label,
  value,
  onChange,
  max = 5,
  multiple = true,
  hint,
  error,
  disabled = false,
}: Props) {
  const [reading, setReading] = useState(false)

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!selected.length || disabled) return

    const invalid = selected.find(
      (file) => !ACCEPTED_TYPES.includes(file.type) || file.size > MAX_BYTES,
    )
    if (invalid) {
      toast.error(
        invalid.size > MAX_BYTES
          ? `${invalid.name} is larger than 5MB.`
          : 'Use PNG, JPEG, WEBP or GIF images only.',
      )
      return
    }

    const slot = max === 1 ? 1 : Math.max(0, max - value.length)
    const chosen = (multiple ? selected : selected.slice(0, 1)).slice(0, slot)
    if (chosen.length < selected.length) {
      toast.error(`You can add only ${slot} more image${slot === 1 ? '' : 's'}.`)
    }
    if (!chosen.length) return

    setReading(true)
    try {
      const uploaded = await Promise.all(chosen.map(readAsDataUrl))
      onChange(max === 1 ? uploaded : [...value, ...uploaded])
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not read the selected images.')
    } finally {
      setReading(false)
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor="image-upload">{label}</Label>
        <span className="text-xs text-ink-500">
          {value.length}/{max} images
        </span>
      </div>

      <label
        htmlFor="image-upload"
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-ink-200 bg-ink-50 px-4 py-6 text-center transition-colors hover:border-primary-700 hover:bg-primary-50',
          disabled && 'cursor-not-allowed opacity-50',
          error && 'border-rose-400 bg-rose-50/50',
        )}
      >
        <ImagePlusIcon className="h-6 w-6 text-primary-700" aria-hidden />
        <span className="text-sm font-medium text-ink-900">
          {reading ? 'Reading images...' : 'Choose product images'}
        </span>
        <span className="text-xs text-ink-500">PNG, JPEG, WEBP or GIF · up to 5MB each</span>
        <input
          id="image-upload"
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          multiple={multiple}
          onChange={handleFiles}
          disabled={disabled || reading || value.length >= max}
          className="sr-only"
        />
      </label>

      {value.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {value.map((image, index) => (
            <div key={`${image.slice(0, 40)}-${index}`} className="relative h-20 w-20 overflow-hidden rounded-lg border border-ink-100">
              {/* Local preview data URLs and stored ImgBB URLs are both plain images. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt={`Image ${index + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => onChange(value.filter((_, i) => i !== index))}
                disabled={disabled}
                aria-label={`Remove image ${index + 1}`}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink-900/70 text-white hover:bg-ink-900 disabled:opacity-50"
              >
                <XIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {error ? (
        <p role="alert" className="text-xs font-medium text-rose-700">{error}</p>
      ) : hint ? (
        <p className="text-xs text-ink-500">{hint}</p>
      ) : null}
    </div>
  )
}
