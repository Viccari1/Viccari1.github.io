import { useEffect, useState } from "react"
import ProjectCard from "./components/ProjectCard"
import {
  EXCLUDED_REPOS,
  EXPERIENCES,
  NAV_LINKS,
  STACK_GROUPS,
  getAvailableLanguages,
  getRateLimitUntil,
  readCachedRepos,
  readStaleCachedRepos,
  saveCachedRepos,
  saveRateLimitCooldown,
} from "./data/portfolioData"

const EMAIL = "viccariandrey@gmail.com"

function App() {
  const [repos, setRepos] = useState(() => {
    const fresh = readCachedRepos()
    if (fresh !== null) return fresh
    if (getRateLimitUntil() !== null) return readStaleCachedRepos() ?? []
    return []
  })
  const [rateLimitUntil, setRateLimitUntil] = useState(() =>
    readCachedRepos() === null ? getRateLimitUntil() : null,
  )
  const [loading, setLoading] = useState(
    () => readCachedRepos() === null && getRateLimitUntil() === null,
  )
  const [error, setError] = useState(false)
  const [selectedLang, setSelectedLang] = useState("Todos")
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (readCachedRepos() !== null || getRateLimitUntil() !== null) return

    const controller = new AbortController()

    fetch("https://api.github.com/users/Viccari1/repos?sort=updated&per_page=30", {
      signal: controller.signal,
    })
      .then(async (res) => {
        if (res.status === 403 || res.status === 429) {
          let message = ""
          try {
            const body = await res.json()
            message = body?.message || ""
          } catch {
            // Ignora erro ao ler corpo da resposta
          }

          if (
            res.status === 429 ||
            res.headers.get("X-RateLimit-Remaining") === "0" ||
            message.toLowerCase().includes("rate limit")
          ) {
            const until = saveRateLimitCooldown(res.headers.get("X-RateLimit-Reset"))
            const rateLimitErr = new Error("RATE_LIMIT")
            rateLimitErr.until = until
            throw rateLimitErr
          }
        }

        if (!res.ok) throw new Error("Erro ao buscar repositórios")
        return res.json()
      })
      .then((data) => {
        const updatedData = data
          .filter((repo) => !repo.fork && !EXCLUDED_REPOS.has(repo.name))
          .map((repo) => ({
            ...repo,
            imagem: `https://raw.githubusercontent.com/Viccari1/${repo.name}/${repo.default_branch || "main"}/doc/img/telainicial.png`,
          }))

        setRepos(updatedData)
        setRateLimitUntil(null)
        setLoading(false)
        saveCachedRepos(updatedData)
      })
      .catch((err) => {
        if (err.name === "AbortError") return
        if (err.message === "RATE_LIMIT") {
          const stale = readStaleCachedRepos()
          if (stale) {
            setRepos(stale)
          } else {
            setRateLimitUntil(err.until ?? null)
          }
          setLoading(false)
          return
        }
        setError(true)
        setLoading(false)
      })

    return () => controller.abort()
  }, [])

  const languages = getAvailableLanguages(repos)
  const filteredRepos =
    selectedLang === "Todos"
      ? repos
      : repos.filter((repo) => repo.language === selectedLang)

  const handleCopyEmail = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(EMAIL)
        setCopiedEmail(true)
        setTimeout(() => setCopiedEmail(false), 2000)
      }
    } catch {
      // Fallback silencioso caso a permissão de clipboard seja negada
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#2a2c2e] text-gray-100">
      {/* HEADER */}
      <header className="sticky top-0 z-20 bg-[#2a2c2e]/90 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between">
          <a
            href="#"
            className="text-lg font-bold tracking-tight text-gray-100 hover:text-blue-400 transition"
          >
            Andrey Viccari
          </a>

          <nav className="hidden sm:flex items-center gap-6 md:gap-7 text-sm text-gray-300">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-blue-400 transition"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
            className="sm:hidden p-2 rounded-lg text-gray-300 hover:text-white hover:bg-[#1f2123] border border-white/10 transition cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {menuOpen && (
          <nav className="sm:hidden border-t border-white/5 bg-[#2a2c2e] px-6 py-3 flex flex-col gap-2 text-sm text-gray-300">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="py-1.5 hover:text-blue-400 transition"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main className="max-w-6xl mx-auto px-6 md:px-10 py-10 md:py-14 space-y-20">
        {/* HERO */}
        <section className="bg-[#1f2123] border border-white/5 rounded-2xl p-8 md:p-14 text-center shadow-xl">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Disponível para oportunidades
          </span>

          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
            Andrey Viccari
          </h1>
          <p className="mt-3 text-xl md:text-2xl font-medium text-blue-400">
            Desenvolvedor Full-Stack Júnior
          </p>
          <p className="mt-5 max-w-2xl mx-auto text-gray-300 leading-relaxed">
            Desenvolvo aplicações web de ponta a ponta com{" "}
            <span className="text-white font-medium">React</span>,{" "}
            <span className="text-white font-medium">Python / Django</span>,{" "}
            <span className="text-white font-medium">C#</span> e{" "}
            <span className="text-white font-medium">Docker</span> — com foco em código limpo,
            integração de APIs e resolução de problemas reais.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#projetos"
              className="px-6 py-2.5 rounded-lg bg-blue-500 hover:bg-blue-400 text-white font-medium text-sm transition shadow-sm"
            >
              Ver Projetos
            </a>
            <a
              href="https://github.com/Viccari1"
              target="_blank"
              rel="noreferrer"
              className="px-6 py-2.5 rounded-lg bg-[#2a2c2e] hover:bg-[#34373a] border border-white/10 text-gray-100 font-medium text-sm transition"
            >
              GitHub
            </a>
            <a
              href="#contato"
              className="px-6 py-2.5 rounded-lg border border-white/15 hover:border-blue-400/50 text-gray-200 hover:text-blue-300 font-medium text-sm transition"
            >
              Entrar em Contato
            </a>
          </div>
        </section>

        {/* SOBRE & STACK */}
        <section id="sobre" className="grid grid-cols-1 lg:grid-cols-5 gap-8 scroll-mt-24">
          <div className="lg:col-span-2 bg-[#1f2123] border border-white/5 rounded-xl p-7 shadow-lg">
            <h2 className="text-2xl font-semibold mb-4 border-b border-white/10 pb-3">
              Sobre Mim
            </h2>
            <p className="text-gray-300 leading-relaxed mb-4">
              Olá! Sou Andrey Viccari, desenvolvedor focado em construir soluções práticas do
              front-end ao back-end.
            </p>
            <p className="text-gray-400 leading-relaxed">
              Gosto de transformar ideias em produtos funcionais, estruturando APIs, interfaces
              responsivas e automações com atenção à organização e facilidade de manutenção.
            </p>
          </div>

          <div
            id="stack"
            className="lg:col-span-3 bg-[#1f2123] border border-white/5 rounded-xl p-7 shadow-lg scroll-mt-24"
          >
            <h2 className="text-2xl font-semibold mb-5 border-b border-white/10 pb-3">
              Stack Tecnológica
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {STACK_GROUPS.map((group) => (
                <div key={group.title}>
                  <h3 className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-3">
                    {group.title}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="px-3 py-1 rounded-md text-sm bg-[#2a2c2e] text-gray-200 border border-white/10"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* EXPERIÊNCIA */}
        <section id="experiencia" className="scroll-mt-24">
          <h2 className="text-3xl font-bold mb-6">Experiência Profissional</h2>
          <div className="space-y-4">
            {EXPERIENCES.map((exp) => (
              <article
                key={`${exp.company}-${exp.role}`}
                className="bg-[#1f2123] border border-white/5 rounded-xl p-6 md:p-7 shadow-lg flex flex-col sm:flex-row gap-6 items-start"
              >
                <a
                  href={exp.website}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 w-20 h-20 rounded-xl bg-[#16181a] border border-white/10 p-3 flex items-center justify-center hover:border-blue-400/40 transition"
                  title={exp.company}
                >
                  <img
                    src={exp.logo}
                    alt={`Logo da ${exp.company}`}
                    className="w-full h-full object-contain"
                  />
                </a>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <div>
                      <h3 className="text-xl font-semibold text-white">{exp.role}</h3>
                      <a
                        href={exp.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-400 hover:underline text-sm font-medium"
                      >
                        {exp.company} ↗
                      </a>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#2a2c2e] text-gray-300 border border-white/10">
                      {exp.period}
                    </span>
                  </div>

                  <p className="text-gray-300 text-sm leading-relaxed mt-3 mb-4">
                    {exp.description}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {exp.highlights.map((item) => (
                      <span
                        key={item}
                        className="px-2.5 py-0.5 rounded-md text-xs bg-[#2a2c2e] text-gray-300 border border-white/10"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* PROJETOS - GITHUB API */}
        <section id="projetos" className="scroll-mt-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-3xl font-bold">Projetos (GitHub)</h2>
              <p className="text-gray-400 text-sm mt-1">
                Carregados dinamicamente via API pública do GitHub.
              </p>
            </div>

            {!loading && !error && languages.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {["Todos", ...languages].map((lang) => {
                  const active = selectedLang === lang
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setSelectedLang(lang)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                        active
                          ? "bg-blue-500 text-white"
                          : "bg-[#1f2123] text-gray-300 border border-white/10 hover:border-blue-400/40"
                      }`}
                    >
                      {lang}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {loading && (
            <p className="text-center text-gray-400 py-10">Carregando projetos...</p>
          )}
          {rateLimitUntil && repos.length === 0 && (
            <div className="bg-[#1f2123] border border-white/10 rounded-xl p-6 text-center max-w-xl mx-auto">
              <p className="text-gray-200 font-medium mb-2">
                Limite temporário da API pública do GitHub atingido.
              </p>
              <p className="text-gray-400 text-sm mb-4">
                As novas consultas foram pausadas por alguns minutos para evitar bloqueios. Você pode
                ver todos os repositórios diretamente no GitHub:
              </p>
              <a
                href="https://github.com/Viccari1?tab=repositories"
                target="_blank"
                rel="noreferrer"
                className="text-blue-400 hover:underline text-sm font-medium"
              >
                Abrir repositórios no GitHub →
              </a>
            </div>
          )}
          {error && (
            <p className="text-center text-red-400 py-10">
              Não foi possível carregar os repositórios do GitHub no momento.
            </p>
          )}

          {!loading && !error && !rateLimitUntil && filteredRepos.length === 0 && (
            <p className="text-center text-gray-400 py-10">
              Nenhum projeto encontrado para esse filtro.
            </p>
          )}

          {!loading && !error && filteredRepos.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRepos.slice(0, 6).map((repo) => (
                <ProjectCard key={repo.id} repo={repo} />
              ))}
            </div>
          )}
        </section>

        {/* CONTATO */}
        <section id="contato" className="scroll-mt-24">
          <div className="bg-[#1f2123] border border-white/5 rounded-2xl p-8 md:p-10 shadow-lg">
            <div className="text-center max-w-xl mx-auto mb-8">
              <h2 className="text-3xl font-bold">Contato</h2>
              <p className="text-gray-400 text-sm mt-2">
                Aberto a oportunidades como Desenvolvedor Full-Stack Júnior. Escolha o canal mais
                prático para conversar:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
              <div className="bg-[#2a2c2e] border border-white/10 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-400 mb-1">E-mail</p>
                  <a
                    href={`mailto:${EMAIL}`}
                    className="text-blue-400 hover:underline font-medium break-all text-sm"
                  >
                    {EMAIL}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="mt-4 w-full py-2 rounded-lg text-xs font-medium bg-[#1f2123] hover:bg-[#16181a] border border-white/10 text-gray-200 transition cursor-pointer"
                >
                  {copiedEmail ? "E-mail copiado!" : "Copiar e-mail"}
                </button>
              </div>

              <a
                href="https://github.com/Viccari1"
                target="_blank"
                rel="noreferrer"
                className="bg-[#2a2c2e] border border-white/10 hover:border-blue-400/40 rounded-xl p-5 flex flex-col justify-between transition"
              >
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-400 mb-1">GitHub</p>
                  <p className="text-blue-400 font-medium text-sm">github.com/Viccari1</p>
                </div>
                <span className="mt-4 text-xs text-gray-400">Ver repositórios →</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/5 py-8 text-center text-gray-500 text-sm">
        © {new Date().getFullYear()} — Andrey Viccari. Todos os direitos reservados.
      </footer>
    </div>
  )
}

export default App
