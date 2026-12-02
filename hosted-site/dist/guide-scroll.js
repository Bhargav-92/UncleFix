export function observeGuide(root) {
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return () => {}
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
  let stop
  function configure() {
    stop?.()
    if (preference.matches) return
    const playing = new Map()
    const inView = new Set()
    const photos = root.querySelectorAll('.ng-photo')
    let frame = 0

    function paintPhotos() {
      frame = 0
      for (const frameElement of inView) {
        const bounds = frameElement.getBoundingClientRect()
        const progress = Math.max(0, Math.min(1, (innerHeight - bounds.top) / (innerHeight + bounds.height)))
        const offset = (progress - 0.5) * 9
        frameElement.firstElementChild.style.transform = 'translateY(' + offset + '%) scale(1.12)'
      }
    }
    function requestPaint() {
      if (!frame && inView.size) frame = requestAnimationFrame(paintPhotos)
    }
    const photoObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) inView.add(entry.target)
        else inView.delete(entry.target)
      }
      requestPaint()
    })
    photos.forEach(photo => photoObserver.observe(photo))
    const entrances = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting)
      visible.forEach(({ target }, index) => {
        const card = target.dataset.entry === 'card'
        const photo = target.dataset.entry === 'photo'
        const from = photo ? 'translateY(30px) rotate(-2deg)' : card ? 'translateY(34px)' : 'translateX(-34px)'
        playing.get(target)?.cancel()
        const animation = target.animate([
          { transform: from, opacity: .67 },
          { transform: 'none', opacity: 1 }
        ], { duration: photo ? 900 : 740, delay: card ? Math.min(index, 3) * 65 : 0, easing: 'cubic-bezier(.2,.75,.22,1)', fill: 'backwards' })
        playing.set(target, animation)
        animation.onfinish = () => playing.delete(target)
      })
    }, { rootMargin: '0px 0px -9% 0px', threshold: 0 })
    root.querySelectorAll('[data-entry]').forEach(element => entrances.observe(element))
    window.addEventListener('scroll', requestPaint, { passive: true })
    window.addEventListener('resize', requestPaint)
    stop = () => {
      entrances.disconnect()
      photoObserver.disconnect()
      window.removeEventListener('scroll', requestPaint)
      window.removeEventListener('resize', requestPaint)
      cancelAnimationFrame(frame)
      playing.forEach(animation => animation.cancel())
      photos.forEach(photo => photo.firstElementChild.style.removeProperty('transform'))
      stop = undefined
    }
  }
  configure()
  preference.addEventListener('change', configure)
  return () => { preference.removeEventListener('change', configure); stop?.() }
}

const hosted = document.querySelector('[data-hosted-guide]')
if (hosted) observeGuide(hosted)
