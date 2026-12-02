(() => {
  const home = document.querySelector('#home')
  const { gsap, ScrollTrigger } = window
  if (!home || !gsap || !ScrollTrigger) return
  gsap.registerPlugin(ScrollTrigger)
  let media

  function syncGuide() {
    if (home.hidden) {
      media?.revert()
      media = undefined
      return
    }
    if (media) return
    media = gsap.matchMedia()
    media.add({
      motion: '(prefers-reduced-motion: no-preference)',
      wide: '(min-width: 741px)'
    }, ({ conditions }) => {
      if (!conditions.motion) return
      const wide = conditions.wide
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .addLabel('open')
        .fromTo('.reveal-slats i', { scaleY: 1 }, {
          scaleY: 0, duration: wide ? 0.95 : 0.52, stagger: 0.065
        }, 'open')
        .from('.title-mask > *', { yPercent: 105, duration: 0.78, stagger: 0.11 }, 'open+=0.06')
        .from('.cover-rule', { scaleX: 0, duration: 1 }, 'open+=0.12')
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: '.guide .cover', start: 'top top', end: 'bottom top', scrub: true }
      })
      timeline.addLabel('workbench')
        .to('.drill-portrait', {
          scale: wide ? 1.12 : 1.035, transformOrigin: '50% 35%'
        }, 'workbench')

    }, home)
  }

  new MutationObserver(syncGuide).observe(home, { attributes: true, attributeFilter: ['hidden'] })
  syncGuide()
  document.fonts.ready.then(() => { if (media) ScrollTrigger.refresh() })
})()
