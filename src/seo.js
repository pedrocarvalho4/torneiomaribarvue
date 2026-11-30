import { registrationOpenDate, tournamentLocation } from './data/tournament.js'

export const siteUrl = 'https://torneiomaribar.netlify.app'

const pages = {
  home: ['/', 'Torneio Maribar 2027 — Voleibol de Praia na Torreira', 'O Torneio Maribar realiza-se a 7 e 8 de agosto de 2027 na Praia da Torreira. Consulta os escalões e as informações de inscrição.'],
  about: ['/sobre', 'Sobre o Torneio Maribar | Voleibol de Praia', 'Conhece o Torneio Maribar, um torneio de duplas de voleibol de praia que junta atletas e público na Torreira.'],
  'past-editions': ['/edicoes-passadas', 'Edições Passadas | Torneio Maribar', 'Revê os vídeos oficiais e recorda as edições anteriores do Torneio Maribar de voleibol de praia.'],
  info: ['/informacoes-inscricoes', 'Inscrições e Preços | Torneio Maribar 2027', 'As inscrições abrem a 1 de junho de 2027. Consulta os preços, as vagas por escalão e a localização do torneio.'],
  calendar: ['/calendarios-resultados', 'Calendários e Resultados 2026 | Torneio Maribar', 'Consulta os calendários, os jogos por campo e as classificações da edição de 2026 do Torneio Maribar.'],
  'calendar-2027-preview': [null, 'Calendário de 2027 — Pré-visualização | Torneio Maribar', 'Pré-visualização do calendário de 2027.'],
  gallery: ['/galeria', 'Galeria de Fotos | Torneio Maribar', 'Explora os álbuns de fotografias das edições do Torneio Maribar de voleibol de praia.'],
  rules: ['/regulamento', 'Regulamento | Torneio Maribar 2027', 'Consulta as regras, os escalões, o formato competitivo e os prémios do Torneio Maribar de 2027.'],
  'test-schedule': [null, 'Calendário de Testes | Torneio Maribar', 'Página de testes do calendário do torneio.'],
  'not-found': [null, 'Página não encontrada | Torneio Maribar', 'O endereço pedido não corresponde a uma página do Torneio Maribar.'],
}

export function getPageMetadata(name) {
  const [path, title, description] = pages[name] ?? pages['not-found']
  return {
    title,
    description,
    canonical: path === null ? null : `${siteUrl}${path === '/' ? path : `${path}/`}`,
    noindex: path === null,
    event: name === 'home' ? {
      '@context': 'https://schema.org',
      '@type': 'SportsEvent',
      name: 'Torneio Maribar 2027',
      description,
      sport: 'Voleibol de praia',
      startDate: '2027-08-07',
      endDate: '2027-08-08',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      eventStatus: 'https://schema.org/EventScheduled',
      url: `${siteUrl}/`,
      image: [`${siteUrl}/images/galeria/fotos2026s-900.webp`],
      location: {
        '@type': 'Place',
        name: tournamentLocation,
        address: { '@type': 'PostalAddress', addressLocality: 'Torreira', addressCountry: 'PT' },
      },
      organizer: { '@type': 'Organization', name: 'Torneio Maribar', url: `${siteUrl}/` },
      offers: {
        '@type': 'Offer',
        url: `${siteUrl}/informacoes-inscricoes/`,
        price: 15,
        priceCurrency: 'EUR',
        validFrom: registrationOpenDate,
      },
    } : null,
  }
}
