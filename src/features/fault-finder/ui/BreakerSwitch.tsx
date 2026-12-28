type BreakerSwitchProps = {
  label: string
  tripped: boolean
  onSelect: () => void
}

/** One fuse board switch. The selected fault is shown as the tripped switch. */
export function BreakerSwitch({ label, tripped, onSelect }: BreakerSwitchProps) {
  return (
    <button
      type="button"
      aria-pressed={tripped}
      onClick={onSelect}
      className="group flex cursor-pointer flex-col items-center gap-4 rounded-xl"
    >
      <span className="flex w-full flex-col items-center rounded-lg bg-linear-to-b from-white to-panel px-2 py-4 shadow-[0_1px_0_white_inset,0_6px_14px_rgb(42_18_45/0.16)] sm:py-5">
        <span className={`size-2.5 rounded-full transition-colors ${tripped ? 'bg-accent' : 'bg-line'}`} />
        <span className="relative mt-4 h-24 w-9 rounded-md bg-ink/90 shadow-[inset_0_3px_6px_rgb(0_0_0/0.5)] sm:h-32 sm:w-12">
          <span
            className={`absolute inset-x-1 h-1/2 rounded transition-[top,background-color] duration-200 motion-reduce:transition-none ${
              tripped ? 'top-[calc(50%-0.25rem)] bg-accent' : 'top-1 bg-line group-hover:bg-white'
            }`}
          >
            <span className="absolute inset-x-2 top-1/2 h-0.5 bg-ink/30" />
          </span>
        </span>
      </span>
      <span className={`text-center text-sm leading-tight font-semibold sm:text-base ${tripped ? 'text-brand' : 'text-muted'}`}>
        {label}
      </span>
    </button>
  )
}
