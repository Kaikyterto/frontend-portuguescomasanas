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
        ) : recomendacoes.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-4 text-center text-xs font-bold text-slate-500 dark:text-slate-400">
            Nenhuma sugestão disponível no momento.
          </div>
        ) : (
          <div className="flex flex-col gap-2 overflow-y-auto pr-1 custom-scrollbar mb-3 max-h-48">
            {recomendacoes.map((item) => {
              const estaAbrindo = abrindoRecomendacaoId === item.questaoId;
              const motivos = item.motivosLabels || item.motivos || [];

              return (
                <button
                  key={item.questaoId}
                  type="button"
                  disabled={estaAbrindo}
                  onClick={() => onAbrirRecomendacao?.(item)}
                  className="text-left bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border-2 border-black dark:border-slate-700 rounded-lg p-2.5 transition cursor-pointer flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-slate-900 dark:text-slate-100 truncate">
                      {item.assuntoNome || `Assunto #${item.assuntoId}`}
                    </span>
                    <span className="text-[10px] font-black text-[#7B5CFA] dark:text-cyan-400 shrink-0">
                      {estaAbrindo ? "Abrindo..." : "Abrir →"}
                    </span>
                  </div>
                  {motivos.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {motivos.map((label, idx) => (
                        <span
                          key={`${item.questaoId}-${idx}`}
                          className="text-[9px] font-black bg-[#F4EFE6] dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-1.5 py-0.5 rounded border border-black dark:border-slate-600"
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <button
        type="button"
        disabled={!primeiraRecomendacao || carregandoRecomendacoes}
        onClick={() => {
          if (primeiraRecomendacao) {
            onAbrirRecomendacao?.(primeiraRecomendacao);
          }
        }}
        className={`w-full border-2 border-black dark:border-slate-700 rounded-xl py-2.5 px-4 font-bold text-xs flex items-center justify-center gap-1 shrink-0 transition ${
          !primeiraRecomendacao || carregandoRecomendacoes
            ? "bg-cyan-300/60 dark:bg-cyan-900/50 text-slate-600 dark:text-slate-400 cursor-not-allowed opacity-60"
            : "bg-cyan-300 dark:bg-cyan-600 text-black dark:text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none cursor-pointer"
        }`}
      >
        VER QUESTÕES ➔
      </button>
    </Card>
  );
}