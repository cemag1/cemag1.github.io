// Bridge that lets the plain-HTML desktop (../desktop.html) render React components.
// Built as a classic script (IIFE) so it also works when the page is opened from disk.
import { createRoot, type Root } from 'react-dom/client'
import MacOSMenuBar, { type MacOSMenuBarProps } from '@/components/ui/mac-os-menu-bar'
import MacOSDock, { type MacOSDockProps } from '@/components/ui/mac-os-dock'
import './island.css'

const roots = new WeakMap<Element, Root>()

function rootFor(el: Element) {
  let r = roots.get(el)
  if (!r) { r = createRoot(el); roots.set(el, r) }
  return r
}

/** Render (or re-render with new props) the macOS menu bar into `el`. */
export function renderMenuBar(el: Element, props: MacOSMenuBarProps) {
  rootFor(el).render(<MacOSMenuBar {...props} />)
}

/** Render (or re-render with new props) the macOS dock into `el`. */
export function renderDock(el: Element, props: MacOSDockProps) {
  rootFor(el).render(<MacOSDock {...props} />)
}
