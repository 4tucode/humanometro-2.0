import { createRouter, createWebHistory } from 'vue-router'
import {auth} from "@/db/firebase"
const routes = [
  {
    path: '/',
    name: 'register',
    component: () => import('../views/RegisterView.vue'),
    meta: {
      title: 'Regístrate | Humanómetro',
      description: 'Crea tu cuenta en Humanómetro para comenzar a registrar tu perfil y obtener diagnósticos personalizados.',
      robots: 'index,follow'
    }
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
    meta: {
      title: 'Inicia sesión | Humanómetro',
      description: 'Accede a tu cuenta de Humanómetro para continuar donde lo dejaste.',
      robots: 'noindex,nofollow'
    }
  },
  {
    path: '/perfil',
    name: 'perfil',
    component: () => import('../views/PerfilView.vue'),
    meta: {requiresAuth: true, title: 'Tu perfil | Humanómetro', description: 'Consulta y actualiza tu información y diagnósticos en Humanómetro.', robots: 'noindex,nofollow'}
  },
  {
    path: '/preguntas',
    name: 'preguntas',
    component: () => import('../views/PreguntasView.vue'),
    meta: {requiresAuth: true, title: 'Cuestionario | Humanómetro', description: 'Responde el cuestionario de Humanómetro para obtener tu diagnóstico.', robots: 'noindex,nofollow'}
  }
]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
})

router.beforeEach( (to, from, next)  => {
  const requiresAuth = to.matched.some( (record) => record.meta.requiresAuth)
  const unsubscribe = auth.onAuthStateChanged( (user) => {
    
    if(requiresAuth && !user){
      next({name: 'login'})
    }else if (requiresAuth && user && !user.emailVerified){
      next(false)
    }else{
      next() // permite la navegacion a la ruta deseada
    }
    unsubscribe() // dejar de hacer el seguimiento de las rutas
  })
})

// SEO: actualizar título, meta descripción, robots, canonical, OG/Twitter, hreflang y JSON-LD en cada navegación
router.afterEach((to) => {
  if (to.meta && to.meta.title) {
    document.title = to.meta.title
  }

  const setMeta = (selector, attr, value) => {
    const el = document.querySelector(selector)
    if (el && value) el.setAttribute(attr, value)
  }

  setMeta('meta[name="description"]', 'content', to.meta?.description)
  setMeta('meta[name="robots"]', 'content', to.meta?.robots || 'index,follow')

  // Canonical y hreflang
  const canonicalHref = new URL(to.fullPath || '/', window.location.origin).toString()
  let canonical = document.querySelector('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.setAttribute('rel', 'canonical')
    document.head.appendChild(canonical)
  }
  canonical.setAttribute('href', canonicalHref)

  let hreflang = document.querySelector('link[rel="alternate"][hreflang="es"]')
  if (!hreflang) {
    hreflang = document.createElement('link')
    hreflang.setAttribute('rel', 'alternate')
    hreflang.setAttribute('hreflang', 'es')
    document.head.appendChild(hreflang)
  }
  hreflang.setAttribute('href', canonicalHref)

  // Open Graph / Twitter
  setMeta('meta[property="og:title"]', 'content', to.meta?.title)
  setMeta('meta[property="og:description"]', 'content', to.meta?.description)
  setMeta('meta[property="og:url"]', 'content', canonicalHref)
  setMeta('meta[name="twitter:title"]', 'content', to.meta?.title)
  setMeta('meta[name="twitter:description"]', 'content', to.meta?.description)

  // JSON-LD: WebSite / Breadcrumb básico
  const existingJsonLd = document.querySelector('script[type="application/ld+json"]')
  if (existingJsonLd) existingJsonLd.remove()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Humanómetro',
    url: canonicalHref
  }
  const script = document.createElement('script')
  script.setAttribute('type', 'application/ld+json')
  script.text = JSON.stringify(jsonLd)
  document.head.appendChild(script)
})

export default router
