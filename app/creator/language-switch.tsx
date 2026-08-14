'use client'

import { useEffect, useState } from 'react'

export default function LanguageSwitch() {
  const [english, setEnglish] = useState(false)

  useEffect(() => {
    const saved =
      localStorage.getItem('saqr-language') === 'en'

    setEnglish(saved)
  }, [])

  function toggle() {
    const next = !english

    setEnglish(next)

    localStorage.setItem(
      'saqr-language',
      next ? 'en' : 'ar'
    )

    document.documentElement.lang =
      next ? 'en' : 'ar'

    document.documentElement.dir =
      next ? 'ltr' : 'rtl'

    window.dispatchEvent(
      new Event('saqr-language-change')
    )
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="h-10 rounded-xl border border-border px-3 text-xs font-bold text-muted-foreground hover:bg-muted/50 hover:text-foreground"
      title="تغيير اللغة"
    >
      {english ? 'AR' : 'EN'}
    </button>
  )
}
