'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

type NavActionContextType = {
  rightSlot: ReactNode
  setRightSlot: (node: ReactNode) => void
}

const NavActionContext = createContext<NavActionContextType>({
  rightSlot: null,
  setRightSlot: () => {},
})

export function NavActionProvider({ children }: { children: ReactNode }) {
  const [rightSlot, setRightSlot] = useState<ReactNode>(null)

  return (
    <NavActionContext.Provider value={{ rightSlot, setRightSlot }}>
      {children}
    </NavActionContext.Provider>
  )
}

export function useNavSlot() {
  return useContext(NavActionContext)
}

export function usePageNavAction(actionNode: ReactNode, deps: unknown[] = []) {
  const { setRightSlot } = useNavSlot()

  useEffect(() => {
    setRightSlot(actionNode)
    return () => setRightSlot(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
