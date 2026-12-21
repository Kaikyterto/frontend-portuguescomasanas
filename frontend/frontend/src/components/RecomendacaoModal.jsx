import { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { MOTIVOS_RECOMENDACAO_LABELS } from "../service/questoesRecomendadas";

export default function RecomendacaoModal({
  isOpen,
  recomendacao,
  questao,
  carregandoQuestao,
  alternativaSelecionada,
  onSelecionarAlternativa,
  onResponder,
  enviandoResposta,
  respostaEnviada,
  resultadoUltimaResposta,
  onProximaRecomendacao,
  temProximaRecomendacao,
  onFechar,
  getAltIdentifier,
}) {
  const fimRespostaRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !enviandoResposta) {
        onFechar();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, enviandoResposta, onFechar]);

  useEffect(() => {
    if (respostaEnviada && fimRespostaRef.current) {
      fimRespostaRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [respostaEnviada]);

  if (!isOpen) return null;

  const motivos = Array.isArray(recomendacao?.motivos)
    ? recomendacao.motivos
    : [];

  const assuntoNome =
    recomendacao?.assuntoNome || questao?.tema || "Assunto recomendado";

  const isCorretaReal =
    resultadoUltimaResposta?.acertou !== undefined
      ? Boolean(resultadoUltimaResposta.acertou)
      : Boolean(
          questao?.alternativas?.find((alt, index) => {
            const altId = getAltIdentifier(alt, index);
            return String(altId) === String(alternativaSelecionada);
          })?.correta
        );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-3 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Questão recomendada do dia"
      onClick={() => {
        if (!enviandoResposta) onFechar();
      }}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl border-[3px] border-black dark:border-slate-700 bg-[#F4EFE6] dark:bg-slate-900 shadow-[8px_8px_0px_#000] dark:shadow-none overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="px-4 py-3 md:px-6 md:py-4 bg-white dark:bg-slate-950 border-b-2 border-black dark:border-slate-800 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-[#FFD700] text-black text-[11px] font-black uppercase px-2.5 py-0.5 rounded-md border border-black">
                Recomendação do dia
              </span>
              <span className="text-xs font-black uppercase text-[#7B5CFA] dark:text-cyan-400">
                {assuntoNome}
              </span>
              {questao?.id && (
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  #{questao.id}
                </span>
              )}
            </div>

            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 font-semibold">
              Selecionada com base no que você precisa revisar e nos seus
              maiores índices de erro.
            </p>

            {motivos.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {motivos.map((motivo) => (
                  <span
                    key={motivo}
                    className={`text-[11px] font-black px-2 py-0.5 rounded border border-black ${
                      motivo === "REVISAO"
                        ? "bg-[#00D2DF] text-black"
                        : "bg-[#FF8AE2] text-black"
                    }`}
                  >
                    {MOTIVOS_RECOMENDACAO_LABELS[motivo] || motivo}
                  </span>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onFechar}
            disabled={enviandoResposta}
            className="shrink-0 bg-slate-200 dark:bg-slate-800 text-black dark:text-white border-2 border-black dark:border-slate-700 rounded-lg px-3 py-1 text-xs font-black hover:bg-slate-300 dark:hover:bg-slate-700 disabled:opacity-50 cursor-pointer"
          >
            ✕ Fechar
          </button>
        </div>

        {/* Corpo */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar">
          {carregandoQuestao ? (
            <div className="py-16 text-center font-black text-slate-700 dark:text-slate-300 animate-pulse">
              Carregando questão recomendada...
            </div>
          ) : !questao ? (
            <div className="py-12 text-center font-bold text-slate-600 dark:text-slate-400">
              Não foi possível exibir esta questão.
            </div>
          ) : (
            <form onSubmit={onResponder} className="flex flex-col gap-4">
              <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border-2 border-black dark:border-slate-700">
                <div className="text-slate-900 dark:text-slate-100 text-sm md:text-base leading-relaxed markdown-content">
                  <ReactMarkdown>
                    {questao.enunciado || "Sem enunciado informado."}
                  </ReactMarkdown>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-black uppercase text-slate-700 dark:text-slate-300">
                  Escolha uma alternativa:
                </span>

                {(questao.alternativas || []).map((alt, index) => {
                  const altId = getAltIdentifier(alt, index);
                  const isCorreta =
                    alt?.correta === true ||
                    alt?.correta === "true" ||
                    alt?.correta === 1;
                  const letra = alt.letra || String.fromCharCode(65 + index);
                  const textoAlt = alt.texto || alt.descricao || "";
                  const isSelecionada =
                    String(alternativaSelecionada) === String(altId);

                  let estilo =
                    "border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700/70";

                  if (respostaEnviada) {
                    if (isCorreta) {
                      estilo =
                        "border-2 border-emerald-600 bg-emerald-100 dark:bg-emerald-950 text-emerald-950 dark:text-emerald-200";
                    } else if (isSelecionada) {
                      estilo =
                        "border-2 border-red-600 bg-red-100 dark:bg-red-950 text-red-950 dark:text-red-200";
                    } else {
                      estilo =
                        "border-2 border-black/40 dark:border-slate-700 bg-white/70 dark:bg-slate-900 opacity-70";
                    }
                  } else if (isSelecionada) {
                    estilo =
                      "border-2 border-[#7B5CFA] bg-violet-50 dark:bg-violet-950/60 text-slate-900 dark:text-slate-100";
                  }

                  return (
                    <label
                      key={`${questao.id}-${altId}`}
                      className={`flex items-start gap-3 p-3 rounded-xl transition ${
                        respostaEnviada ? "cursor-default" : "cursor-pointer"
                      } ${estilo}`}
                    >
                      <input
                        type="radio"
                        name={`modal-alt-${questao.id}`}
                        checked={isSelecionada}
                        disabled={respostaEnviada || enviandoResposta}
                        onChange={() => onSelecionarAlternativa(altId)}
                        className="mt-1 shrink-0 accent-[#7B5CFA]"
                      />
                      <div className="font-bold text-xs md:text-sm flex-1">
                        <span className="font-black mr-2">({letra})</span>
                        <ReactMarkdown components={{ p: "span" }}>
                          {textoAlt}
                        </ReactMarkdown>
                      </div>
                    </label>
                  );
                })}
              </div>

              {!respostaEnviada ? (
                <button
                  type="submit"
                  disabled={enviandoResposta || !alternativaSelecionada}
                  className={`mt-2 border-2 border-black dark:border-slate-700 rounded-xl py-3 font-black text-xs md:text-sm transition ${
                    enviandoResposta || !alternativaSelecionada
                      ? "bg-slate-300 dark:bg-slate-700 text-slate-500 cursor-not-allowed"
                      : "bg-[#7B5CFA] text-white shadow-[3px_3px_0_black] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none cursor-pointer"
                  }`}
                >
                  {enviandoResposta ? "ENVIANDO RESPOSTA..." : "RESPONDER"}
                </button>
              ) : (
                <div ref={fimRespostaRef} className="mt-2 flex flex-col gap-3">
                  <div
                    className={`p-3 rounded-xl border-2 border-black text-center font-black text-sm ${
                      isCorretaReal
                        ? "bg-emerald-300 text-emerald-950"
                        : "bg-red-300 text-red-950"
                    }`}
                  >
                    {isCorretaReal
                      ? "🎉 Boa! Você acertou esta revisão."
                      : "❌ Não foi dessa vez — vale reforçar este assunto."}
                  </div>

                  {questao.explicacao && (
                    <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border-2 border-black dark:border-slate-700">
                      <span className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1">
                        Explicação:
                      </span>
                      <div className="text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 markdown-content">
                        <ReactMarkdown>{questao.explicacao}</ReactMarkdown>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                    <button
                      type="button"
                      onClick={onFechar}
                      className="flex-1 bg-slate-200 dark:bg-slate-800 text-black dark:text-white border-2 border-black dark:border-slate-700 rounded-xl py-3 font-black text-xs cursor-pointer"
                    >
                      VOLTAR AO PAINEL
                    </button>

                    {temProximaRecomendacao && (
                      <button
                        type="button"
                        onClick={onProximaRecomendacao}
                        className="flex-1 bg-[#00D2DF] text-black border-2 border-black rounded-xl py-3 font-black text-xs shadow-[3px_3px_0_black] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none cursor-pointer"
                      >
                        PRÓXIMA RECOMENDADA →
                      </button>
                    )}
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}