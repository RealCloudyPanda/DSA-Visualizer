'use client'

import { useEffect } from 'react'
import { prefsStore } from '@/lib/store/session'

export function MotionPref() {
  const { motion } = prefsStore.use()
  useEffect(() => {
    if (motion === 'reduce') document.documentElement.dataset.motion = 'reduce'
    else delete document.documentElement.dataset.motion
  }, [motion])
  return null
}
