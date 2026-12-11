import { site } from '../data/site.js'

export const whatsappLink = (msg = 'Olá, João! Quero agendar uma aula experimental de teclado.') =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`

export const instagramLink = `https://www.instagram.com/${site.instagram}/`
