'use client'

import { useEffect } from 'react'
import { migrateSameOrigin } from '@/lib/store/legacy'
import { VISUALIZERS } from '@/lib/visualizers/manifest'

const ids = new Set(VISUALIZERS.map(v => v.id))

export function LegacyMigration() {
  useEffect(() => { try { migrateSameOrigin(id => ids.has(id)) } catch {} }, [])
  return null
}
