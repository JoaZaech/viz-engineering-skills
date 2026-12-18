import type { ReactNode } from 'react'
import { Responsive, useContainerWidth } from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'
import { BREAKPOINTS, COLS, GRID, LAYOUTS } from '@/layouts'

/** One responsive grid per tab; each child needs a `key` equal to its id in layouts.ts. Fixed: no dragging, no resizing. */
export function Grid({ tab, children }: { tab: keyof typeof LAYOUTS; children: ReactNode }) {
  const { width, containerRef, mounted } = useContainerWidth()
  return (
    <div ref={containerRef}>
      {mounted && (
        <Responsive
          width={width}
          layouts={LAYOUTS[tab]}
          breakpoints={BREAKPOINTS}
          cols={COLS}
          rowHeight={GRID.rowHeight}
          dragConfig={{ enabled: false }}
          resizeConfig={{ enabled: false }}
          margin={GRID.margin}
          containerPadding={[0, 0]}
        >
          {children}
        </Responsive>
      )}
    </div>
  )
}
