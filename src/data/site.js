// Todo o texto do site mora aqui. Troque o que quiser sem mexer nos componentes.
// ATENÇÃO: o número de WhatsApp e os depoimentos são EXEMPLOS — substitua pelos reais antes de publicar.

export const site = {
  name: 'João Gabriel Rocha',
  shortName: 'João Gabriel',
  initials: 'JG',
  role: 'Professor de teclado',
  instagram: 'joaogabriel_rocha',
  whatsapp: '5500000000000', // EXEMPLO: DDI + DDD + número, só dígitos
  email: 'contato@seudominio.com.br', // EXEMPLO
  city: 'Aulas presenciais e online',
}

export const nav = [
  { id: 'sobre', label: 'Sobre' },
  { id: 'aulas', label: 'Aulas' },
  { id: 'portfolio', label: 'Portfólio' },
  { id: 'alunos', label: 'Alunos' },
  { id: 'depoimentos', label: 'Depoimentos' },
  { id: 'faq', label: 'Dúvidas' },
]

export const hero = {
  kicker: 'Especialista em teclado · mais de 10 anos ensinando',
  title: 'Aprenda teclado com quem vive o palco.',
  text: 'Aulas individuais com método próprio, do primeiro acorde ao palco. Você aprende a tocar as músicas que ama, com técnica, harmonia e confiança.',
  primary: 'Agendar aula experimental',
  secondary: 'Ver como funciona',
  trust: ['10+ anos de aula', 'Presencial e online', 'Do zero ao palco'],
  // Quando tiver o vídeo dele tocando, salve em public/media e coloque o caminho aqui, ex.: '/media/hero.mp4'
  video: '',
  image: '/media/hero-bg.jpg',
  imageMobile: '/media/joao-palco.jpg',
}

export const marquee = [
  'Harmonia', 'Acordes e inversões', 'Leitura de cifra', 'Improvisação', 'Timbres e sintetizadores',
  'Louvor e banda', 'Pop e MPB', 'Técnica e independência', 'Teclado ao vivo', 'Percepção musical',
]

export const about = {
  title: 'Uma década transformando iniciantes em tecladistas.',
  paragraphs: [
    'Sou o João Gabriel, tecladista e professor há mais de 10 anos. Divido a semana entre a sala de aula e o palco, e é dessa mistura que nasce o meu jeito de ensinar: técnica de verdade, aplicada nas músicas que você quer tocar.',
    'Cada aluno tem um plano próprio. Para quem nunca tocou, começamos pela postura, pelos primeiros acordes e pelo ritmo. Para quem já toca, entramos em harmonia, inversões, improviso e timbragem para tocar em banda.',
  ],
  highlights: [
    { title: 'Método próprio', text: 'Sequência testada em anos de aula: você vê progresso já no primeiro mês.' },
    { title: 'Experiência de palco', text: 'O que você aprende é o que funciona ao vivo, com banda e retorno no ouvido.' },
    { title: 'Aula sob medida', text: 'Repertório, ritmo e objetivos definidos junto com você.' },
  ],
}

export const stats = [
  { value: 10, suffix: '+', label: 'anos dando aula de teclado' },
  { value: 1, prefix: '1:1', label: 'aulas individuais, no seu ritmo', static: true },
  { value: 4, label: 'níveis, do zero ao avançado' },
  { value: 2, label: 'formatos: presencial e online' },
]

export const lessons = [
  {
    level: 'Iniciante',
    title: 'Primeiros passos',
    text: 'Postura, dedilhado, notas no teclado, acordes maiores e menores e suas primeiras músicas completas.',
    items: ['Leitura de cifra', 'Ritmos básicos', 'Coordenação das mãos'],
  },
  {
    level: 'Intermediário',
    title: 'Harmonia na prática',
    text: 'Inversões, campo harmônico, acordes com sétima e nona e levadas para pop, MPB e louvor.',
    items: ['Campo harmônico', 'Inversões e voicings', 'Levadas por estilo'],
  },
  {
    level: 'Avançado',
    title: 'Improviso e arranjo',
    text: 'Rearmonização, escalas para improvisar, fills, introduções e criação de arranjos próprios.',
    items: ['Improvisação', 'Rearmonização', 'Arranjo'],
  },
  {
    level: 'Palco',
    title: 'Tecladista de banda',
    text: 'Timbragem, splits e layers, pads, metrônomo e in-ear. Tudo o que você precisa para tocar ao vivo.',
    items: ['Timbres e splits', 'Tocar com banda', 'Ministério e eventos'],
  },
]

export const portfolio = [
  { type: 'image', src: '/media/joao-palco.jpg', title: 'Ao vivo com banda', tag: 'Palco', wide: true },
  // Para adicionar vídeo: { type: 'video', src: '/media/video.mp4', poster: '/media/capa.jpg', title: '...', tag: 'Palco' },
  { type: 'image', src: '/media/joao-estudio.jpg', title: 'Sala de aula', tag: 'Aulas' },
]

export const students = {
  title: 'Para quem são as aulas',
  text: 'Do aluno que nunca encostou num teclado ao músico que quer subir de nível. A aula muda conforme o seu objetivo.',
  profiles: [
    { title: 'Crianças e adolescentes', text: 'Aulas leves e cheias de música, com repertório que eles curtem.' },
    { title: 'Adultos do zero', text: 'Nunca é tarde. Um passo de cada vez, sem teoria chata.' },
    { title: 'Músicos de igreja', text: 'Harmonia, timbres e segurança para tocar no louvor.' },
    { title: 'Quem já toca', text: 'Destrave o improviso, a harmonia e o som de palco.' },
  ],
  journey: [
    { when: 'Mês 1', text: 'Postura, acordes básicos e a primeira música inteira.' },
    { when: 'Mês 3', text: 'Ritmos, inversões e tocar acompanhando gravações.' },
    { when: 'Mês 6', text: 'Campo harmônico, tirar músicas de ouvido e repertório próprio.' },
    { when: 'Mês 12', text: 'Improviso, timbragem e pronto para tocar em banda.' },
  ],
}

// EXEMPLOS de depoimentos: troque pelos reais dos seus alunos.
export const testimonials = [
  { name: 'Mariana S.', role: 'Aluna há 2 anos', text: 'Comecei sem saber onde ficava o dó. Hoje toco no louvor da minha igreja todo domingo. A paciência e o método do João fazem toda a diferença.' },
  { name: 'Carlos E.', role: 'Aluno adulto', text: 'Sempre achei que era tarde para aprender. Em poucos meses já tocava as músicas que eu gosto, e as aulas passam voando.' },
  { name: 'Ana Luiza, mãe do Pedro', role: 'Aluno de 11 anos', text: 'O Pedro espera a semana toda pela aula. O João sabe conversar com criança e ao mesmo tempo cobra a técnica certa.' },
  { name: 'Lucas M.', role: 'Tecladista de banda', text: 'Já tocava, mas travava no improviso. As aulas de harmonia e timbragem mudaram o meu som no palco.' },
]

export const plans = [
  {
    name: 'Presencial',
    text: 'Aula individual no estúdio, com teclados e equipamento à disposição.',
    items: ['Aula individual de 1 hora', 'Material e exercícios', 'Repertório personalizado'],
  },
  {
    name: 'Online ao vivo',
    text: 'A mesma aula, de onde você estiver, por chamada de vídeo.',
    items: ['Aula ao vivo, olho no olho', 'Gravação para revisar', 'Correção por vídeo no WhatsApp'],
    featured: true,
  },
  {
    name: 'Intensivo de palco',
    text: 'Para quem já toca e precisa se preparar para banda, ministério ou evento.',
    items: ['Timbragem do seu teclado', 'Ensaios com playback', 'Plano de estudo semanal'],
  },
]

export const faq = [
  { q: 'Preciso ter teclado para começar?', a: 'Para a aula experimental, não. Para evoluir, o ideal é ter um teclado em casa para praticar. Eu te ajudo a escolher um modelo bom para o seu bolso.' },
  { q: 'A partir de que idade posso fazer aula?', a: 'A partir de 7 anos. Adultos de qualquer idade são muito bem-vindos, e boa parte dos alunos começou do zero.' },
  { q: 'Em quanto tempo vou tocar uma música?', a: 'A maioria dos alunos toca a primeira música completa ainda no primeiro mês, praticando um pouco por dia.' },
  { q: 'Preciso saber ler partitura?', a: 'Não. Começamos por cifra e percepção. A partitura entra se fizer sentido para o seu objetivo.' },
  { q: 'Como funciona a aula online?', a: 'Por chamada de vídeo, com câmera mostrando as mãos. Você recebe exercícios e pode mandar vídeos para correção.' },
]
