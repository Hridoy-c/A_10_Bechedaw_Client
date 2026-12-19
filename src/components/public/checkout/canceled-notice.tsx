'use client'

import { useEffect } from 'react'
import { toast } from 'sonner'

export default function CanceledNotice() {
  useEffect(() => {
    toast.info('Payment canceled', {
      description: "No money was taken. You can check out whenever you're ready.",
    })
  }, [])

  return null
}