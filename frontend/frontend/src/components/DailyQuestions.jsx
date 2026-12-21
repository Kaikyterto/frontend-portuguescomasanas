import { useMemo } from "react";
import Card from "./Card";

export default function DailyQuestions({
  className = "",
  recomendacoes = [],
  carregandoRecomendacoes = false,
  erroRecomendacoes = null,
  abrindoRecomendacaoId = null,
  onAbrirRecomendacao,
  onRecarregarRecomendacoes,
}) {
  const primeiraRecomendacao = recomendacoes[0] || null;
  const estaAbrindo =
    primeiraRecomendacao &&
    abrindoRecomendacaoId === primeiraRecomendacao.questaoId;

  const resumoPorAssunto = useMemo(() => {
    const mapa = new Map();

    for (const item of recomendacoes) {
      const chave = item.assuntoNome || `Assunto #${item.assuntoId || "Geral"}`;
      mapa.set(chave, (mapa.get(chave) || 0) + 1);
    }

    return Array.from(mapa.entries()).map(([assunto, quantidade]) => ({
      assunto,
      quantidade,
    }));
  }, [recomendacoes]);

  return (
    <Card
      className={`w-full lg:w-64 p-4 flex flex-col justify-between border-2 border-black dark:border-slate-800 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-none rounded-xl bg-[#F4EFE6] dark:bg-slate-900 overflow-hidden ${className}`}
    >
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h3 className="text-base font-black leading-tight text-slate-900 dark:text-slate-100 uppercase tracking-wide">
            Questões Recomendadas
          </h3>
          <span className="bg-[#FFD700] dark:bg-amber-500 text-black text-[10px] font-black px-2 py-0.5 rounded border border-black dark:border-slate-700 shrink-0">
            {recomendacoes.length}
          </span>
        </div>

        <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-3 leading-relaxed">
          Uma seleção personalizada de questões para o seu nível e progresso.
        </p>

        {carregandoRecomendacoes ? (
          <div className="flex-1 flex items-center justify-center py-4 text-xs font-bold text-slate-600 dark:text-slate-400 animate-pulse">
            Carregando recomendações...
          </div>
        ) : erroRecomendacoes ? (
          <div className="flex flex-col gap-2 bg-red-50 dark:bg-red-950/60 border-2 border-black dark:border-slate-700 rounded-lg p-2.5 mb-3">
            <p className="text-[11px] font-bold text-red-700 dark:text-red-300">
              {erroRecomendacoes.mensagem}
            </p>
            {erroRecomendacoes.tipo === "RETRYABLE" && (
              <button
                type="button"
                onClick={() => onRecarregarRecomendacoes?.()}
                className="self-start bg-[#00D2DF] dark:bg-cyan-600 text-black dark:text-white border border-black dark:border-slate-700 rounded-md px-2.5 py-1 text-[10px] font-black cursor-pointer"
              >
                Tentar novamente
              </button>
            )}
          </div>
        ) : resumoPorAssunto.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-4 text-center text-xs font-bold text-slate-500 dark:text-slate-400">
            Nenhuma sugestão disponível no momento.
          </div>
        ) : (
          <ul className="text-xs font-bold space-y-1.5 text-slate-800 dark:text-slate-200 list-disc list-inside overflow-y-auto pr-1 custom-scrollbar mt-auto mb-4 max-h-48">
            {resumoPorAssunto.map(({ assunto, quantidade }) => (
              <li key={assunto}>
                {assunto}: {quantidade}{" "}
                {quantidade === 1 ? "questão" : "questões"}
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        type="button"
        disabled={
          !primeiraRecomendacao || carregandoRecomendacoes || estaAbrindo
        }
        onClick={() => {
          if (primeiraRecomendacao) {
            onAbrirRecomendacao?.(primeiraRecomendacao);
          }
        }}
        className={`w-full border-2 border-black dark:border-slate-700 rounded-xl py-2.5 px-4 font-bold text-xs flex items-center justify-center gap-1 shrink-0 transition ${
          !primeiraRecomendacao || carregandoRecomendacoes || estaAbrindo
            ? "bg-cyan-300/60 dark:bg-cyan-900/50 text-slate-600 dark:text-slate-400 cursor-not-allowed opacity-60"
            : "bg-cyan-300 dark:bg-cyan-600 text-black dark:text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none cursor-pointer"
        }`}
      >
        {estaAbrindo ? "ABRINDO..." : "RESPONDER QUESTÕES ➔"}
      </button>
    </Card>
  );
}