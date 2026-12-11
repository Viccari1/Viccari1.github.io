const CACHE_KEY = "reposCacheV2"
const CACHE_TIMESTAMP_KEY = "reposCacheTimestampV2"
const CACHE_EXPIRATION = 1000 * 60 * 60 // 1 hora em ms
const RATE_LIMIT_KEY = "reposRateLimitUntilV2"
const DEFAULT_RATE_LIMIT_COOLDOWN = 1000 * 60 * 10 // 10 minutos em ms

export const EXCLUDED_REPOS = new Set(["Viccari1", "Viccari1.github.io"])

export const NAV_LINKS = [
  { label: "Sobre", href: "#sobre" },
  { label: "Stack", href: "#stack" },
  { label: "Experiência", href: "#experiencia" },
  { label: "Projetos", href: "#projetos" },
  { label: "Contato", href: "#contato" },
]

export const EXPERIENCES = [
  {
    company: "G3Soft",
    role: "Suporte Técnico N1",
    period: "2 anos",
    logo: "/g3soft-logo.png",
    website: "https://g3soft.com.br",
    description:
      "Atendimento e suporte técnico nível 1 para clientes de sistemas de gestão empresarial (ERP) e automação comercial, atuando na triagem, consultas em banco de dados MySQL, diagnóstico de incidentes e apoio direto à operação.",
    highlights: ["Suporte N1", "Sistemas ERP", "MySQL", "Automação Comercial", "Resolução de Incidentes"],
  },
]

export const STACK_GROUPS = [
  {
    title: "Front-end",
    items: ["HTML5", "CSS3", "JavaScript", "React", "Tailwind CSS"],
  },
  {
    title: "Back-end",
    items: ["Python", "Django", "C#", "APIs REST"],
  },
  {
    title: "Dados & DevOps",
    items: ["MySQL", "SQL", "Docker", "Git", "GitHub"],
  },
]

export function readCachedRepos() {
  try {
    const cachedData = localStorage.getItem(CACHE_KEY)
    const cachedTimestamp = Number(localStorage.getItem(CACHE_TIMESTAMP_KEY))
    if (!cachedData || !cachedTimestamp) return null
    if (Date.now() - cachedTimestamp >= CACHE_EXPIRATION) return null
    const parsed = JSON.parse(cachedData)
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function readStaleCachedRepos() {
  try {
    const cachedData = localStorage.getItem(CACHE_KEY)
    if (!cachedData) return null
    const parsed = JSON.parse(cachedData)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null
  } catch {
    return null
  }
}

export function getRateLimitUntil() {
  try {
    const until = Number(localStorage.getItem(RATE_LIMIT_KEY))
    if (!until || Number.isNaN(until)) return null
    if (Date.now() >= until) {
      localStorage.removeItem(RATE_LIMIT_KEY)
      return null
    }
    return until
  } catch {
    return null
  }
}

export function saveRateLimitCooldown(resetHeader) {
  const now = Date.now()
  let until = now + DEFAULT_RATE_LIMIT_COOLDOWN

  if (resetHeader) {
    const parsedResetMs = Number(resetHeader) * 1000
    if (!Number.isNaN(parsedResetMs) && parsedResetMs > now) {
      until = Math.min(parsedResetMs, now + 1000 * 60 * 60)
    }
  }

  try {
    localStorage.setItem(RATE_LIMIT_KEY, String(until))
  } catch {
    // Ignora erro de cota ou modo privado do navegador
  }

  return until
}

export function saveCachedRepos(repos) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(repos))
    localStorage.setItem(CACHE_TIMESTAMP_KEY, String(Date.now()))
  } catch {
    // Ignora erro de cota ou modo privado do navegador
  }
}

export function getAvailableLanguages(repos) {
  const languages = new Set()
  for (const repo of repos) {
    if (repo.language) {
      languages.add(repo.language)
    }
  }
  return Array.from(languages)
}

export function formatRepoDate(isoDate) {
  if (!isoDate) return ""
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      month: "short",
      year: "numeric",
    }).format(new Date(isoDate))
  } catch {
    return ""
  }
}
