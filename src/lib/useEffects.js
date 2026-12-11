import { useEffect } from 'react'

// Efeitos globais: barra de progresso, cartões 3D (data-tilt), luz que segue o mouse (data-spot),
// botões magnéticos (data-magnetic) e parallax (data-parallax="0.1").
export function useEffects() {
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
    const bar = document.querySelector('.progress')
    const parallax = [...document.querySelectorAll('[data-parallax]')]

    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        ticking = false
        const max = document.documentElement.scrollHeight - innerHeight
        if (bar) bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`
        if (reduce) return
        parallax.forEach((el) => {
          const r = el.getBoundingClientRect()
          const off = (r.top + r.height / 2 - innerHeight / 2) * parseFloat(el.dataset.parallax)
          el.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`
        })
      })
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })

    const onMove = (e) => {
      const spot = e.target.closest?.('[data-spot]')
      if (spot) {
        const r = spot.getBoundingClientRect()
        spot.style.setProperty('--mx', `${e.clientX - r.left}px`)
        spot.style.setProperty('--my', `${e.clientY - r.top}px`)
      }
      if (reduce || !fine) return
      const tilt = e.target.closest?.('[data-tilt]')
      if (tilt) {
        const r = tilt.getBoundingClientRect()
        const x = (e.clientX - r.left) / r.width - 0.5
        const y = (e.clientY - r.top) / r.height - 0.5
        tilt.style.transition = 'transform .15s ease-out'
        tilt.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) translateY(-6px)`
        tilt.dataset.tilting = '1'
      }
      const mag = e.target.closest?.('[data-magnetic]')
      if (mag) {
        const r = mag.getBoundingClientRect()
        const x = e.clientX - (r.left + r.width / 2)
        const y = e.clientY - (r.top + r.height / 2)
        mag.style.transform = `translate(${x * 0.18}px, ${y * 0.3}px)`
        mag.dataset.tilting = '1'
      }
    }
    const onOut = (e) => {
      const el = e.target.closest?.('[data-tilt], [data-magnetic]')
      if (!el || el.contains(e.relatedTarget) || !el.dataset.tilting) return
      el.style.transition = 'transform .6s cubic-bezier(.2,.7,.1,1)'
      el.style.transform = ''
      delete el.dataset.tilting
    }
    addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerout', onOut)

    return () => {
      removeEventListener('scroll', onScroll)
      removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerout', onOut)
    }
  }, [])
}
