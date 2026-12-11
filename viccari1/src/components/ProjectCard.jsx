import { useState } from "react"
import { formatRepoDate } from "../data/portfolioData"

export default function ProjectCard({ repo }) {
  const [imgError, setImgError] = useState(false)
  const topics = Array.isArray(repo.topics) ? repo.topics.slice(0, 4) : []
  const updatedLabel = formatRepoDate(repo.updated_at)
  const demoUrl = typeof repo.homepage === "string" ? repo.homepage.trim() : ""

  return (
    <article className="bg-[#1f2123] border border-white/5 hover:border-blue-400/40 rounded-xl p-6 shadow-lg transition flex flex-col">
      {imgError ? (
        <div className="w-full h-44 rounded-lg mb-5 bg-[#16181a] border border-white/5 flex flex-col items-center justify-center text-gray-500 text-sm px-4 text-center">
          <span className="font-mono text-xs text-gray-400 mb-1">
            {repo.language || "Projeto"}
          </span>
          <span>Sem prévia disponível</span>
        </div>
      ) : (
        <div className="w-full h-44 rounded-lg mb-5 bg-[#16181a] border border-white/5 overflow-hidden flex items-center justify-center p-2">
          <img
            src={repo.imagem}
            alt={`Prévia do projeto ${repo.name}`}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-contain rounded"
          />
        </div>
      )}

      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="text-xl font-semibold text-gray-100 break-words">
          {repo.name}
        </h3>
        {repo.stargazers_count > 0 && (
          <span className="shrink-0 text-xs font-medium px-2 py-1 rounded-md bg-yellow-500/10 text-yellow-300 border border-yellow-500/20">
            ★ {repo.stargazers_count}
          </span>
        )}
      </div>

      <p className="text-gray-300 text-sm leading-relaxed mb-4 flex-1">
        {repo.description || "Projeto publicado no GitHub."}
      </p>

      {topics.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {topics.map((topic) => (
            <span
              key={topic}
              className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20"
            >
              {topic}
            </span>
          ))}
        </div>
      )}

      <div className="mt-auto pt-4 border-t border-white/5">
        <div className="flex items-center justify-between text-xs text-gray-400 mb-4">
          <span className="font-medium text-gray-300">
            {repo.language || "Multi-stack"}
          </span>
          {updatedLabel && <span>Atualizado em {updatedLabel}</span>}
        </div>

        <div className="flex items-center gap-4 text-sm font-medium">
          <a
            href={repo.html_url}
            target="_blank"
            rel="noreferrer"
            className="text-blue-400 hover:text-blue-300 hover:underline transition"
          >
            Código no GitHub →
          </a>
          {demoUrl && (
            <a
              href={demoUrl}
              target="_blank"
              rel="noreferrer"
              className="text-emerald-400 hover:text-emerald-300 hover:underline transition"
            >
              Ver Demo ↗
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
