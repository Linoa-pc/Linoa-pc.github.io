export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('reveal', {
    getSSRProps() {
      return {}
    },
    mounted(el: HTMLElement, binding) {
      if (typeof window === 'undefined') return
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduce || !('IntersectionObserver' in window)) {
        el.classList.add('is-visible')
        return
      }
      el.classList.add('reveal')
      if (typeof binding.value === 'number') {
        el.style.setProperty('--reveal-delay', `${binding.value}ms`)
      } else if (binding.value && typeof binding.value === 'object' && 'delay' in binding.value) {
        el.style.setProperty('--reveal-delay', `${(binding.value as { delay: number }).delay}ms`)
      }
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              el.classList.add('is-visible')
              observer.unobserve(el)
              break
            }
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
      )
      observer.observe(el)
    },
  })
})
