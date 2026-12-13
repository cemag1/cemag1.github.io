import MenuBarDemo from '@/components/demo/mac-os-menu-bar-demo'
import DockDemo from '@/components/demo/mac-os-dock-demo'

// Component playground (npm run dev): each demo fills one screen, scroll for the next.
// The site itself mounts components through src/island.tsx, built into ../assets/app/
// (npm run build:island).
export default function App() {
  return (
    <>
      <MenuBarDemo />
      <DockDemo />
    </>
  )
}
