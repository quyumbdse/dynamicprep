'use client'

import { type PrepItem, type CategoryOption } from '@/lib/services/prepItemService'
import { usePrepItemRowState } from '@/components/items/usePrepItemRowState'
import { PrepItemMobileCards } from '@/components/items/PrepItemMobileCards'
import { PrepItemDesktopTable } from '@/components/items/PrepItemDesktopTable'

export function PrepItemsResponsiveList({
  items,
  categories,
  onUpdated,
  onDeleted,
}: {
  items: PrepItem[]
  categories: CategoryOption[]
  restaurantName?: string
  onUpdated: (item: PrepItem) => void
  onDeleted: (deletedItem: PrepItem) => void
}) {
   const ctrl = usePrepItemRowState({ items, categories, onUpdated, onDeleted })

  return (
    <>
      <PrepItemMobileCards items={items} categories={categories} ctrl={ctrl} />
      <PrepItemDesktopTable items={items} categories={categories} ctrl={ctrl} />
    </>
  )
}
