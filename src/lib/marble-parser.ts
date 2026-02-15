/**
 * Marble diagram parser/serializer.
 *
 * Syntax:
 *   - : one frame of time
 *   a-z, 0-9 : emission values
 *   | : completion
 *   # : error
 *   ( ) : synchronous grouping (multiple values in one frame)
 *   ^ : subscription point (hot observable)
 *   ! : unsubscription point
 */

export interface MarbleEvent {
  frame: number
  type: 'next' | 'error' | 'complete'
  value?: string
}

export function parseMarble(marble: string, frameSize = 10): MarbleEvent[] {
  const events: MarbleEvent[] = []
  let frame = 0
  let inGroup = false

  for (let i = 0; i < marble.length; i++) {
    const ch = marble[i]

    switch (ch) {
      case ' ':
        break
      case '-':
        if (!inGroup) frame += frameSize
        break
      case '(':
        inGroup = true
        break
      case ')':
        inGroup = false
        frame += frameSize
        break
      case '|':
        events.push({ frame, type: 'complete' })
        if (!inGroup) frame += frameSize
        break
      case '#':
        events.push({ frame, type: 'error' })
        if (!inGroup) frame += frameSize
        break
      case '^':
      case '!':
        // subscription/unsubscription markers — skip but advance frame
        if (!inGroup) frame += frameSize
        break
      default:
        events.push({ frame, type: 'next', value: ch })
        if (!inGroup) frame += frameSize
        break
    }
  }

  return events
}

export function serializeMarble(
  events: MarbleEvent[],
  frameSize = 10,
): string {
  if (events.length === 0) return ''

  const maxFrame = Math.max(...events.map((e) => e.frame))
  const totalSlots = maxFrame / frameSize + 1
  const slots: string[] = new Array(totalSlots).fill('-')

  // Group events by frame
  const byFrame = new Map<number, MarbleEvent[]>()
  for (const ev of events) {
    const slot = ev.frame / frameSize
    if (!byFrame.has(slot)) byFrame.set(slot, [])
    byFrame.get(slot)!.push(ev)
  }

  for (const [slot, evs] of byFrame) {
    if (evs.length === 1) {
      const ev = evs[0]
      slots[slot] = ev.type === 'complete' ? '|' : ev.type === 'error' ? '#' : ev.value!
    } else {
      const inner = evs
        .map((ev) =>
          ev.type === 'complete' ? '|' : ev.type === 'error' ? '#' : ev.value!,
        )
        .join('')
      slots[slot] = `(${inner})`
    }
  }

  return slots.join('')
}
