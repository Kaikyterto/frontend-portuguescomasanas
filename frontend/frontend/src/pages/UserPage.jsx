import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { buscarDadosUsuarioLogado, listarMeusCursos } from "../service/user";
import { criarResposta, listarMinhasRespostas } from "../service/answer";
import { cursoService } from "../service/curso";
import { bancaService } from "../service/banca";
import { assuntoService } from "../service/assunto";
import {
  listarRecomendacoes,
  buscarQuestaoPorId,
} from "../service/questoesRecomendadas";
import ReactMarkdown from "react-markdown";
import Navbar from "../components/Navbar";
import { links } from "../ultils/links";
import SidebarStats from "../components/SidebarStats";
import ModuleProgress from "../components/ModuleProgress";
import EvolutionChart from "../components/EvolutionChart";
import DailyQuestions from "../components/DailyQuestions";
import RecomendacaoModal from "../components/RecomendacaoModal";
import Card from "../components/Card";
import AlertModal from "../components/AlertModal";
import { questaoService } from "../service/questao";

export default function UserPage() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erroAuth, setErroAuth] = useState("");

  const [questoes, setQuestoes] = useState([]);
  const [carregandoQuestoes, setCarregandoQuestoes] = useState(false);
  const [erroQuestoes, setErroQuestoes] = useState("");
  const [exibirBanco, setExibirBanco] = useState(false);

  const [recomendacoes, setRecomendacoes] = useState([]);
  const [carregandoRecomendacoes, setCarregandoRecomendacoes] = useState(false);
  const [erroRecomendacoes, setErroRecomendacoes] = useState(null);
  const [abrindoRecomendacaoId, setAbrindoRecomendacaoId] = useState(null);

  // Estado isolado para o popup de questão recomendada
  const [modalRecomendacaoAberto, setModalRecomendacaoAberto] = useState(false);
  const [recomendacaoAtiva, setRecomendacaoAtiva] = useState(null);
  const [questaoRecomendada, setQuestaoRecomendada] = useState(null);
  const [carregandoQuestaoRecomendada, setCarregandoQuestaoRecomendada] =
    useState(false);
  const [alternativaRecomendada, setAlternativaRecomendada] = useState("");
  const [respostaRecomendadaEnviada, setRespostaRecomendadaEnviada] =
    useState(false);
  const [enviandoRespostaRecomendada, setEnviandoRespostaRecomendada] =
    useState(false);
  const [resultadoRecomendada, setResultadoRecomendada] = useState(null);
  const [tempoInicioRecomendada, setTempoInicioRecomendada] = useState(null);

  const [paginaAtual, setPaginaAtual] = useState(0);
  const [tamanhoPagina] = useState(20);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [isFirst, setIsFirst] = useState(true);
  const [isLast, setIsLast] = useState(false);

  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [listaAssuntos, setListaAssuntos] = useState([]);
  const [listaBancas, setListaBancas] = useState([]);

  const [filtros, setFiltros] = useState({
    assuntoId: "",
    bancaId: "",
    nivel: "",
    texto: "",
  });

  const [filtrosAtivos, setFiltrosAtivos] = useState({
    assuntoId: "",
    bancaId: "",
    nivel: "",
    texto: "",
  });

  const [questaoSelecionada, setQuestaoSelecionada] = useState(null);
  const [indiceQuestaoAtual, setIndiceQuestaoAtual] = useState(0);
  const [alternativaSelecionada, setAlternativaSelecionada] = useState("");
  const [respostaEnviada, setRespostaEnviada] = useState(false);
  const [enviandoResposta, setEnviandoResposta] = useState(false);
  const [tempoInicio, setTempoInicio] = useState(null);
  const [resultadoUltimaResposta, setResultadoUltimaResposta] = useState(null);

  const fimRespostaRef = useRef(null);
  const recomendacoesAbortRef = useRef(null);
  const abrirRecomendacaoAbortRef = useRef(null);

  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    type: "success",
    message: "",
  });

  const [userStats, setUserStats] = useState({
    total: 0,
    correct: 0,
    wrong: 0,
    evolutionPercentage: 0,
  });

  const [cursos, setCursos] = useState([]);

  const getAltIdentifier = (alt, index) => {
    if (
      alt &&
      alt.id !== undefined &&
      alt.id !== null &&
      String(alt.id).trim() !== ""
    ) {
      return String(alt.id);
    }
    return String(index);
  };

  const handleSessaoExpirada = useCallback(() => {
    localStorage.removeItem("@PortuguessComAnas:token");
    setErroAuth("Sessão expirada. Redirecionando para a página de login...");
    setTimeout(() => navigate("/login"), 1500);
  }, [navigate]);

  const carregarRecomendacoes = useCallback(
    async (tokenOverride) => {
      const token =
        typeof tokenOverride === "string" && tokenOverride
          ? tokenOverride
          : localStorage.getItem("@PortuguessComAnas:token");

      if (!token) return;

      if (recomendacoesAbortRef.current) {
        recomendacoesAbortRef.current.abort();
      }
      const controller = new AbortController();
      recomendacoesAbortRef.current = controller;

      setCarregandoRecomendacoes(true);
      setErroRecomendacoes(null);

      try {
        const data = await listarRecomendacoes(token, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setRecomendacoes(Array.isArray(data) ? data : []);
      } catch (error) {
        if (error?.name === "AbortError" || controller.signal.aborted) return;

        if (error?.status === 401 || error?.code === "UNAUTHORIZED") {
          handleSessaoExpirada();
          return;
        }
        if (error?.status === 403 || error?.code === "FORBIDDEN") {
          setErroRecomendacoes({
            tipo: "FORBIDDEN",
            mensagem:
              error.message ||
              "Seu perfil ou matrícula não possui acesso às recomendações.",
          });
          return;
        }
        setErroRecomendacoes({
          tipo: "RETRYABLE",
          mensagem:
            error?.message ||
            "Não foi possível carregar as recomendações no momento.",
        });
      } finally {
        if (recomendacoesAbortRef.current === controller) {
          setCarregandoRecomendacoes(false);
        }
      }
    },
    [handleSessaoExpirada]
  );

  useEffect(() => {
    return () => {
      recomendacoesAbortRef.current?.abort();
      abrirRecomendacaoAbortRef.current?.abort();
    };
  }, []);

  const fecharModalRecomendacao = useCallback(() => {
    abrirRecomendacaoAbortRef.current?.abort();
    setModalRecomendacaoAberto(false);
    setRecomendacaoAtiva(null);
    setQuestaoRecomendada(null);
    setCarregandoQuestaoRecomendada(false);
    setAlternativaRecomendada("");
    setRespostaRecomendadaEnviada(false);
    setEnviandoRespostaRecomendada(false);
    setResultadoRecomendada(null);
    setTempoInicioRecomendada(null);
  }, []);

  const handleAbrirRecomendacao = async (item) => {
    const token = localStorage.getItem("@PortuguessComAnas:token");
    if (!token) {
      handleSessaoExpirada();
      return;
    }

    if (abrirRecomendacaoAbortRef.current) {
      abrirRecomendacaoAbortRef.current.abort();
    }
    const controller = new AbortController();
    abrirRecomendacaoAbortRef.current = controller;

    setRecomendacaoAtiva(item);
    setQuestaoRecomendada(null);
    setAlternativaRecomendada("");
    setRespostaRecomendadaEnviada(false);
    setEnviandoRespostaRecomendada(false);
    setResultadoRecomendada(null);
    setCarregandoQuestaoRecomendada(true);
    setModalRecomendacaoAberto(true);
    setAbrindoRecomendacaoId(item.questaoId);

    try {
      const questao = await buscarQuestaoPorId(item.questaoId, token, {
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;

      setQuestaoRecomendada({
        ...questao,
        tema: questao.tema || item.assuntoNome || "Questão Recomendada",
      });
      setTempoInicioRecomendada(Date.now());
    } catch (error) {
      if (error?.name === "AbortError" || controller.signal.aborted) return;
      fecharModalRecomendacao();

      if (error?.status === 401 || error?.code === "UNAUTHORIZED") {
        handleSessaoExpirada();
        return;
      }
      if (error?.status === 403 || error?.code === "FORBIDDEN") {
        setModalConfig({
          isOpen: true,
          type: "error",
          message:
            error?.message ||
            "Seu perfil ou matrícula não possui acesso a esta questão.",
        });
        return;
      }
      setModalConfig({
        isOpen: true,
        type: "error",
        message:
          error?.message || "Não foi possível abrir a questão recomendada.",
      });
    } finally {
      if (abrirRecomendacaoAbortRef.current === controller) {
        setAbrindoRecomendacaoId(null);
        setCarregandoQuestaoRecomendada(false);
      }
    }
  };

  const handleResponderRecomendacao = async (e) => {
    e.preventDefault();
    if (
      !questaoRecomendada ||
      !alternativaRecomendada ||
      enviandoRespostaRecomendada ||
      respostaRecomendadaEnviada
    ) {
      return;
    }

    setEnviandoRespostaRecomendada(true);

    const altObj = questaoRecomendada.alternativas?.find((alt, index) => {
      const altId = getAltIdentifier(alt, index);
      return String(altId) === String(alternativaRecomendada);
    });

    const altFinal =
      altObj ||
      questaoRecomendada.alternativas?.[Number(alternativaRecomendada)];

    const altIdParaEnviar =
      altFinal?.id !== undefined && altFinal?.id !== null
        ? Number(altFinal.id)
        : Number(alternativaRecomendada);

    const tempoGastoSegundos = tempoInicioRecomendada
      ? Math.floor((Date.now() - tempoInicioRecomendada) / 1000)
      : 0;

    try {
      const respostaServidor = await criarResposta({
        questaoId: Number(questaoRecomendada.id),
        alternativaId: altIdParaEnviar,
        tempoGasto: Number(tempoGastoSegundos),
      });

      setResultadoRecomendada(respostaServidor);
      setRespostaRecomendadaEnviada(true);

      setRecomendacoes((prev) =>
        prev.filter((rec) => rec.questaoId !== questaoRecomendada.id)
      );

      await Promise.all([
        carregarEstatisticasUsuario(),
        carregarRecomendacoes(),
      ]);
    } catch (error) {
      if (error?.status === 401) {
        fecharModalRecomendacao();
        handleSessaoExpirada();
        return;
      }
      setModalConfig({
        isOpen: true,
        type: "error",
        message: "Erro ao salvar sua resposta: " + (error.message || error),
      });
    } finally {
      setEnviandoRespostaRecomendada(false);
    }
  };

  const handleAdquirirCurso = (curso) => {
    const cursoId = curso?.id;
    if (!cursoId) {
      setModalConfig({
        isOpen: true,
        type: "error",
        message: "ID do curso não encontrado.",
      });
      return;
    }
    navigate(`/payment/${cursoId}`);
  };

  useEffect(() => {
    if (respostaEnviada && fimRespostaRef.current) {
      setTimeout(() => {
        fimRespostaRef.current.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }, 100);
    }
  }, [respostaEnviada]);

  const carregarEstatisticasUsuario = async () => {
    try {
      const responseRespostas = await listarMinhasRespostas();

      const minhasRespostas = Array.isArray(responseRespostas)
        ? responseRespostas
        : responseRespostas?.content || responseRespostas?.dados || [];

      const total = minhasRespostas.length;
      const correct = minhasRespostas.filter((r) => r.acertou).length;
      const wrong = total - correct;
      const evolutionPercentage =
        total > 0 ? Math.round((correct / total) * 100) : 0;

      setUserStats({
        total,
        correct,
        wrong,
        evolutionPercentage,
      });
    } catch (error) {
      console.error("Erro ao carregar estatísticas do usuário:", error);
    }
  };

  useEffect(() => {
    async function verificarAutenticacao() {
      const token = localStorage.getItem("@PortuguessComAnas:token");
      if (!token) {
        setErroAuth("Acesso negado. Redirecionando para a página de login...");
        setTimeout(() => navigate("/login"), 2000);
        return;
      }

      try {
        setLoading(true);

        const [dadosUsuario, dadosCursos, meusCursosRes] = await Promise.all([
          buscarDadosUsuarioLogado(token),
          cursoService.listar(token),
          listarMeusCursos(token).catch(() => []),
        ]);

        setUsuario(dadosUsuario);

        try {
          const [assuntosRes, bancasRes] = await Promise.all([
            assuntoService.listarAssuntos(token).catch(() => []),
            bancaService.listar(token).catch(() => []),
          ]);
          setListaAssuntos(
            Array.isArray(assuntosRes)
              ? assuntosRes
              : assuntosRes?.content || []
          );
          setListaBancas(
            Array.isArray(bancasRes) ? bancasRes : bancasRes?.content || []
          );
        } catch (fErr) {
          console.error("Erro ao carregar filtros auxiliares:", fErr);
        }

        const idsCursosComAcesso = new Set(
          (meusCursosRes || [])
            .filter((m) => m.status === "ATIVA")
            .map((m) => m.cursoId)
        );

        const cursosComStatus = (dadosCursos || []).map((curso) => ({
          ...curso,
          temAcesso:
            idsCursosComAcesso.has(curso.id) ||
            curso.comprado === true ||
            curso.liberado === true,
        }));

        setCursos(cursosComStatus);
        await Promise.all([
          carregarEstatisticasUsuario(),
          carregarRecomendacoes(token),
        ]);
      } catch (error) {
        console.error("Erro ao carregar dados da página:", error);
        localStorage.removeItem("@PortuguessComAnas:token");
        setErroAuth(
          "Sessão expirada ou erro ao carregar dados. Faça login novamente."
        );
        setTimeout(() => navigate("/login"), 2000);
      } finally {
        setLoading(false);
      }
    }

    verificarAutenticacao();
  }, [navigate, carregarRecomendacoes]);

  const handleCarregarBancoQuestoes = async (
    paginaDesejada = 0,
    filtrosParaAplicar = null
  ) => {
    try {
      setCarregandoQuestoes(true);
      setErroQuestoes("");
      const token = localStorage.getItem("@PortuguessComAnas:token");

      const objetoFiltros =
        filtrosParaAplicar !== null ? filtrosParaAplicar : filtrosAtivos;

      const filtrosLimpos = Object.fromEntries(
        Object.entries(objetoFiltros || {}).filter(
          ([_, v]) => v !== "" && v !== null && v !== undefined
        )
      );

      const dadosRetorno = await questaoService.listar(
        token,
        paginaDesejada,
        tamanhoPagina,
        filtrosLimpos
      );

      if (dadosRetorno && Array.isArray(dadosRetorno.content)) {
        setQuestoes(dadosRetorno.content);
        setPaginaAtual(
          dadosRetorno.page !== undefined ? dadosRetorno.page : paginaDesejada
        );
        setTotalPages(dadosRetorno.totalPages || 1);
        setTotalElements(
          dadosRetorno.totalElements || dadosRetorno.content.length
        );
        setIsFirst(dadosRetorno.first ?? true);
        setIsLast(dadosRetorno.last ?? true);
      } else if (Array.isArray(dadosRetorno)) {
        setQuestoes(dadosRetorno);
        setPaginaAtual(0);
        setTotalPages(1);
        setTotalElements(dadosRetorno.length);
        setIsFirst(true);
        setIsLast(true);
      } else {
        setQuestoes([]);
        setTotalPages(0);
        setTotalElements(0);
      }

      setExibirBanco(true);
      setQuestaoSelecionada(null);
      setIndiceQuestaoAtual(0);
      setAlternativaSelecionada("");
      setRespostaEnviada(false);
      setEnviandoResposta(false);
      setResultadoUltimaResposta(null);
    } catch (error) {
      setErroQuestoes(
        "Você não tem acesso ao banco de questões. Adquira algum curso para desbloquear!"
      );
    } finally {
      setCarregandoQuestoes(false);
    }
  };

  const handleMudarPagina = (novaPagina) => {
    if (novaPagina >= 0 && novaPagina < totalPages) {
      handleCarregarBancoQuestoes(novaPagina, filtrosAtivos);
    }
  };

  const handleAplicarFiltros = (e) => {
    e.preventDefault();
    setFiltrosAtivos(filtros);
    handleCarregarBancoQuestoes(0, filtros);
  };

  const handleLimparFiltros = () => {
    const filtrosLimpos = {
      assuntoId: "",
      bancaId: "",
      nivel: "",
      texto: "",
    };
    setFiltros(filtrosLimpos);
    setFiltrosAtivos(filtrosLimpos);
    handleCarregarBancoQuestoes(0, filtrosLimpos);
  };

  const handleResponderQuestao = async (e) => {
    e.preventDefault();

    if (enviandoResposta || respostaEnviada) return;

    if (!alternativaSelecionada) {
      setModalConfig({
        isOpen: true,
        type: "error",
        message: "Selecione uma alternativa antes de responder!",
      });
      return;
    }

    setEnviandoResposta(true);

    const altObj = questaoSelecionada?.alternativas?.find((alt, index) => {
      const altId = getAltIdentifier(alt, index);
      return String(altId) === String(alternativaSelecionada);
    });

    const altFinal =
      altObj ||
      questaoSelecionada?.alternativas[Number(alternativaSelecionada)];

    const altIdParaEnviar =
      altFinal?.id !== undefined && altFinal?.id !== null
        ? Number(altFinal.id)
        : Number(alternativaSelecionada);

    const tempoFinal = Date.now();
    const tempoGastoSegundos = tempoInicio
      ? Math.floor((tempoFinal - tempoInicio) / 1000)
      : 0;

    const payload = {
      questaoId: Number(questaoSelecionada?.id),
      alternativaId: altIdParaEnviar,
      tempoGasto: Number(tempoGastoSegundos),
    };

    try {
      const respostaServidor = await criarResposta(payload);
      setResultadoUltimaResposta(respostaServidor);
      setRespostaEnviada(true);

      setRecomendacoes((prev) =>
        prev.filter((rec) => rec.questaoId !== questaoSelecionada?.id)
      );

      await Promise.all([
        carregarEstatisticasUsuario(),
        carregarRecomendacoes(),
      ]);
    } catch (error) {
      if (error?.status === 401) {
        handleSessaoExpirada();
        return;
      }
      setModalConfig({
        isOpen: true,
        type: "error",
        message: "Erro ao salvar sua resposta: " + (error.message || error),
      });
    } finally {
      setEnviandoResposta(false);
    }
  };

  const handleProximaQuestao = () => {
    const proximoIndice = indiceQuestaoAtual + 1;
    if (proximoIndice < questoes.length) {
      setIndiceQuestaoAtual(proximoIndice);
      setQuestaoSelecionada(questoes[proximoIndice]);
      setAlternativaSelecionada("");
      setRespostaEnviada(false);
      setEnviandoResposta(false);
      setResultadoUltimaResposta(null);
      setTempoInicio(Date.now());
      const containerScroll = document.querySelector(".custom-scrollbar");
      if (containerScroll) containerScroll.scrollTop = 0;
    } else {
      setModalConfig({
        isOpen: true,
        type: "success",
        message: "Você concluiu todas as questões desta página!",
      });
      setQuestaoSelecionada(null);
      setAlternativaSelecionada("");
      setRespostaEnviada(false);
      setEnviandoResposta(false);
      setResultadoUltimaResposta(null);
    }
  };

  const handleVoltarBanco = () => {
    setQuestaoSelecionada(null);
    setIndiceQuestaoAtual(0);
    setAlternativaSelecionada("");
    setRespostaEnviada(false);
    setEnviandoResposta(false);
    setResultadoUltimaResposta(null);
    setExibirBanco(false);
  };

  if (loading && !erroAuth) {
    return (
      <div className="min-h-screen bg-[#F4EFE6] dark:bg-slate-950 flex items-center justify-center">
        <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 animate-pulse uppercase tracking-wider">
          Carregando plataforma...
        </h1>
      </div>
    );
  }

  if (erroAuth) {
    return (
      <div className="min-h-screen bg-[#F4EFE6] dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="rounded-2xl border-[3px] border-black bg-[#FF6B6B] dark:bg-red-900 p-6 text-center font-bold text-black dark:text-white shadow-[6px_6px_0px_#000] max-w-sm w-full">
          {erroAuth}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4EFE6] dark:bg-slate-950 font-sans flex flex-col transition-colors duration-200">
      <Navbar links={links} usuario={usuario} />

      <main className="flex-1 flex flex-col lg:flex-row gap-6 p-4 md:p-6 bg-gradient-to-tr from-[#00D2DF] via-[#7B5CFA] to-[#FF42DE] border-b-2 border-black lg:overflow-hidden">
        {/* CONTAINER 1 */}
        <div className="w-full lg:w-80 shrink-0 flex flex-col gap-4 order-1 lg:order-3">
          <div className="min-h-[200px] lg:flex-1 flex order-1 lg:order-1">
            <DailyQuestions
              className="w-full h-full"
              recomendacoes={recomendacoes}
              carregandoRecomendacoes={carregandoRecomendacoes}
              erroRecomendacoes={erroRecomendacoes}
              abrindoRecomendacaoId={abrindoRecomendacaoId}
              onAbrirRecomendacao={handleAbrirRecomendacao}
              onRecarregarRecomendacoes={() => carregarRecomendacoes()}
            />
          </div>

          <div className="min-h-[220px] lg:flex-1 flex order-2 lg:order-2">
            <EvolutionChart
              percentage={userStats.evolutionPercentage}
              className="w-full h-full"
            />
          </div>
        </div>

        {/* CONTAINER 2 */}
        <div className="flex-1 flex flex-col order-2 lg:order-2 w-full min-w-0">
          <Card className="flex-1 flex flex-col bg-[#F4EFE6] dark:bg-slate-900 h-full !overflow-x-hidden overflow-x-hidden !p-0 border-2 border-black dark:border-slate-800 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-none rounded-xl">
            <div className="px-4 py-3 md:px-5 md:py-4 border-b-2 border-black dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 ">
                <span className="text-lg md:text-xl">
                  {questaoSelecionada ? "✍️" : exibirBanco ? "📂" : "📚"}
                </span>
                <h2 className="text-slate-900 dark:text-slate-100 text-sm md:text-lg font-black tracking-wide uppercase truncate">
                  {questaoSelecionada
                    ? `Responder Questão (${indiceQuestaoAtual + 1}/${
                        questoes.length
                      })`
                    : exibirBanco
                    ? `Banco de Questões (Pág. ${paginaAtual + 1} de ${
                        totalPages || 1
                      })`
                    : "Cursos disponíveis"}
                </h2>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {exibirBanco && !questaoSelecionada && (
                  <button
                    onClick={() => setMostrarFiltros(!mostrarFiltros)}
                    className="bg-[#FFD700] dark:bg-amber-500 text-black text-xs font-bold px-2.5 py-1 rounded-md border border-black dark:border-slate-700 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] dark:shadow-none hover:bg-yellow-400 cursor-pointer touch-manipulation active:scale-95 transition"
                  >
                    🔍 {mostrarFiltros ? "Ocultar Filtros" : "Filtrar"}
                  </button>
                )}

                {questaoSelecionada ? (
                  <button
                    onClick={() => {
                      setQuestaoSelecionada(null);
                      setAlternativaSelecionada("");
                      setRespostaEnviada(false);
                      setEnviandoResposta(false);
                      setResultadoUltimaResposta(null);
                    }}
                    className="bg-slate-200 dark:bg-slate-800 text-black dark:text-white text-xs font-bold px-2.5 py-1 rounded-md border border-black dark:border-slate-700 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] dark:shadow-none hover:bg-slate-300 dark:hover:bg-slate-700 cursor-pointer touch-manipulation active:scale-95 transition"
                  >
                    Voltar à Lista
                  </button>
                ) : exibirBanco ? (
                  <button
                    onClick={handleVoltarBanco}
                    className="bg-slate-200 dark:bg-slate-800 text-black dark:text-white text-xs font-bold px-2.5 py-1 rounded-md border border-black dark:border-slate-700 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] dark:shadow-none hover:bg-slate-300 dark:hover:bg-slate-700 cursor-pointer touch-manipulation active:scale-95 transition"
                  >
                    Voltar
                  </button>
                ) : null}
                <span className="bg-[#7B5CFA] text-white text-xs font-bold px-2.5 py-1 rounded-md border border-black dark:border-slate-700 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] dark:shadow-none">
                  {questaoSelecionada
                    ? `Questão #${questaoSelecionada.id || "Detalhe"}`
                    : exibirBanco
                    ? `${totalElements} Total`
                    : `${cursos.length} Cursos`}
                </span>
              </div>
            </div>

            {exibirBanco && !questaoSelecionada && mostrarFiltros && (
              <form
                onSubmit={handleAplicarFiltros}
                className="p-3 bg-slate-100 dark:bg-slate-950 border-b-2 border-black dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 text-xs"
              >
                <div>
                  <label className="block font-black mb-0.5 text-slate-800 dark:text-slate-200">
                    Texto / Enunciado
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: acentuação..."
                    value={filtros.texto}
                    onChange={(e) =>
                      setFiltros({ ...filtros, texto: e.target.value })
                    }
                    className="w-full border-2 border-black dark:border-slate-700 rounded-lg p-1.5 font-bold bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#7B5CFA]"
                  />
                </div>

                <div>
                  <label className="block font-black mb-0.5 text-slate-800 dark:text-slate-200">
                    Assunto
                  </label>
                  <select
                    value={filtros.assuntoId}
                    onChange={(e) =>
                      setFiltros({ ...filtros, assuntoId: e.target.value })
                    }
                    className="w-full border-2 border-black dark:border-slate-700 rounded-lg p-1.5 font-bold bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#7B5CFA]"
                  >
                    <option value="">Todos os Assuntos</option>
                    {listaAssuntos.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.nome || a.titulo}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-black mb-0.5 text-slate-800 dark:text-slate-200">
                    Banca
                  </label>
                  <select
                    value={filtros.bancaId}
                    onChange={(e) =>
                      setFiltros({ ...filtros, bancaId: e.target.value })
                    }
                    className="w-full border-2 border-black dark:border-slate-700 rounded-lg p-1.5 font-bold bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#7B5CFA]"
                  >
                    <option value="">Todas as Bancas</option>
                    {listaBancas.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.nome || b.titulo}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-black mb-0.5 text-slate-800 dark:text-slate-200">
                    Nível
                  </label>
                  <select
                    value={filtros.nivel}
                    onChange={(e) =>
                      setFiltros({ ...filtros, nivel: e.target.value })
                    }
                    className="w-full border-2 border-black dark:border-slate-700 rounded-lg p-1.5 font-bold bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#7B5CFA]"
                  >
                    <option value="">Todos os Níveis</option>
                    <option value="FACIL">Fácil</option>
                    <option value="MEDIO">Médio</option>
                    <option value="DIFICIL">Difícil</option>
                  </select>
                </div>

                <div className="lg:col-span-4 flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleLimparFiltros}
                    className="bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-black dark:border-slate-700 rounded-lg px-3 py-1 font-bold text-xs hover:bg-slate-300 dark:hover:bg-slate-700 touch-manipulation cursor-pointer"
                  >
                    Limpar Filtros
                  </button>
                  <button
                    type="submit"
                    className="bg-[#00D2DF] dark:bg-cyan-600 text-black dark:text-white border border-black dark:border-slate-700 rounded-lg px-4 py-1 font-black text-xs shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] dark:shadow-none touch-manipulation cursor-pointer"
                  >
                    Buscar Questões
                  </button>
                </div>
              </form>
            )}

            <div className="flex-1 relative p-3 md:p-5 overflow-hidden flex flex-col bg-[#F4EFE6] dark:bg-slate-900">
              <div className="flex-1 flex flex-col gap-3 max-h-[60vh] lg:max-h-[calc(100vh-320px)] overflow-y-auto pr-1 md:pr-4 custom-scrollbar pb-4">
                {carregandoQuestoes && exibirBanco ? (
                  <div className="text-center font-bold text-slate-700 dark:text-slate-300 py-10 animate-pulse">
                    Carregando questões...
                  </div>
                ) : questaoSelecionada ? (
                  <form
                    onSubmit={handleResponderQuestao}
                    className="flex flex-col gap-4 bg-white dark:bg-slate-800 p-4 md:p-5 rounded-xl border-2 border-black dark:border-slate-700 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-none"
                  >
                    <div>
                      <span className="text-xs font-black uppercase text-[#7B5CFA] dark:text-cyan-400 bg-[#7B5CFA]/10 dark:bg-cyan-950 px-2 py-1 rounded border border-[#7B5CFA]/30 dark:border-cyan-800">
                        {questaoSelecionada.tema || "Questão de Português"}
                      </span>
                      <div className="text-slate-900 dark:text-slate-100 text-sm md:text-base mt-3 leading-relaxed markdown-content">
                        <ReactMarkdown>
                          {questaoSelecionada.enunciado ||
                            "Sem enunciado informado."}
                        </ReactMarkdown>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 mt-2">
                      <span className="text-xs font-black uppercase text-slate-700 dark:text-slate-300">
                        Alternativas:
                      </span>
                      {questaoSelecionada.alternativas &&
                      questaoSelecionada.alternativas.length > 0 ? (
                        questaoSelecionada.alternativas.map((alt, index) => {
                          const altId = getAltIdentifier(alt, index);
                          const isCorreta =
                            alt?.correta === true ||
                            alt?.correta === "true" ||
                            alt?.correta === 1;
                          const letra =
                            alt.letra || String.fromCharCode(65 + index);
                          const textoAlt = alt.texto || alt.descricao || "";

                          const isSelecionada =
                            String(alternativaSelecionada) === String(altId);

                          let estiloAlternativa =
                            "border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/80 active:scale-[0.99]";

                          if (respostaEnviada) {
                            if (isCorreta) {
                              estiloAlternativa =
                                "border-2 border-emerald-600 dark:border-emerald-500 bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-200";
                            } else if (isSelecionada) {
                              estiloAlternativa =
                                "border-2 border-red-600 dark:border-red-500 bg-red-100 dark:bg-red-950 text-red-900 dark:text-red-200";
                            } else {
                              estiloAlternativa =
                                "border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 opacity-75";
                            }
                          } else if (isSelecionada) {
                            estiloAlternativa =
                              "border-2 border-cyan-500 dark:border-cyan-400 bg-cyan-50 dark:bg-cyan-950/60 text-slate-900 dark:text-slate-100 active:scale-[0.99]";
                          }

                          return (
                            <label
                              key={`${questaoSelecionada.id}-${altId}`}
                              className={`flex items-start gap-3 p-3 rounded-xl transition select-none touch-manipulation ${
                                respostaEnviada
                                  ? "cursor-default"
                                  : "cursor-pointer"
                              } ${estiloAlternativa}`}
                            >
                              <input
                                type="radio"
                                name={`alternativa-${questaoSelecionada.id}`}
                                checked={isSelecionada}
                                onChange={() => {
                                  if (respostaEnviada || enviandoResposta)
                                    return;
                                  setAlternativaSelecionada(altId);
                                }}
                                disabled={respostaEnviada || enviandoResposta}
                                className="mt-1 shrink-0 accent-[#7B5CFA] cursor-pointer"
                              />
                              <div className="font-bold text-xs md:text-sm text-inherit break-words flex-1 pointer-events-none">
                                <span className="font-black mr-2">
                                  ({letra})
                                </span>
                                <ReactMarkdown components={{ p: "span" }}>
                                  {textoAlt}
                                </ReactMarkdown>
                              </div>
                            </label>
                          );
                        })
                      ) : (
                        <div className="text-sm font-bold text-slate-500 dark:text-slate-400 italic p-2">
                          Nenhuma alternativa cadastrada para esta questão.
                        </div>
                      )}
                    </div>

                    {!respostaEnviada ? (
                      <button
                        type="submit"
                        disabled={enviandoResposta || !alternativaSelecionada}
                        className={`mt-4 border-2 border-black dark:border-slate-700 rounded-xl py-3 font-black transition text-xs md:text-sm ${
                          enviandoResposta
                            ? "bg-slate-300 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed shadow-none animate-pulse"
                            : "bg-[#7B5CFA] text-white shadow-[3px_3px_0_black] dark:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none active:translate-x-1 active:translate-y-1 cursor-pointer touch-manipulation"
                        }`}
                      >
                        {enviandoResposta
                          ? "ENVIANDO RESPOSTA..."
                          : "RESPONDER"}
                      </button>
                    ) : (
                      <div className="mt-4 flex flex-col gap-3">
                        {(() => {
                          const isCorretaReal =
                            resultadoUltimaResposta?.acertou !== undefined
                              ? Boolean(resultadoUltimaResposta.acertou)
                              : (() => {
                                  const altSelecionadaObj =
                                    questaoSelecionada.alternativas?.find(
                                      (alt, index) => {
                                        const altId = getAltIdentifier(
                                          alt,
                                          index
                                        );
                                        return (
                                          String(altId) ===
                                          String(alternativaSelecionada)
                                        );
                                      }
                                    );
                                  return Boolean(altSelecionadaObj?.correta);
                                })();

                          return (
                            <>
                              <div
                                className={`p-3 rounded-xl border-2 border-black dark:border-slate-700 text-center font-black text-sm ${
                                  isCorretaReal
                                    ? "bg-emerald-300 dark:bg-emerald-900 text-emerald-950 dark:text-emerald-100"
                                    : "bg-red-300 dark:bg-red-900 text-red-950 dark:text-red-100"
                                }`}
                              >
                                {isCorretaReal
                                  ? "🎉 Resposta Correta!"
                                  : "❌ Resposta Incorreta!"}
                              </div>
                              {questaoSelecionada.explicacao && (
                                <div className="bg-slate-100 dark:bg-slate-950 p-4 rounded-xl border-2 border-black dark:border-slate-700 overflow-hidden">
                                  <span className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1">
                                    Explicação:
                                  </span>
                                  <div className="text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 markdown-content break-words overflow-x-auto">
                                    <ReactMarkdown>
                                      {questaoSelecionada.explicacao}
                                    </ReactMarkdown>
                                  </div>
                                </div>
                              )}
                            </>
                          );
                        })()}
                        <div
                          ref={fimRespostaRef}
                          className="flex flex-col sm:flex-row gap-3 pt-2"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setQuestaoSelecionada(null);
                              setIndiceQuestaoAtual(0);
                              setAlternativaSelecionada("");
                              setRespostaEnviada(false);
                              setEnviandoResposta(false);
                              setResultadoUltimaResposta(null);
                            }}
                            className="flex-1 bg-slate-200 dark:bg-slate-800 text-black dark:text-white border-2 border-black dark:border-slate-700 rounded-xl py-3 font-black shadow-[3px_3px_0_black] dark:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none active:translate-x-1 active:translate-y-1 transition cursor-pointer touch-manipulation text-xs"
                          >
                            VOLTAR À LISTA
                          </button>

                          <button
                            type="button"
                            onClick={handleProximaQuestao}
                            className="flex-1 bg-[#00D2DF] dark:bg-cyan-600 text-black dark:text-white border-2 border-black dark:border-slate-700 rounded-xl py-3 font-black shadow-[3px_3px_0_black] dark:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none active:translate-x-1 active:translate-y-1 transition cursor-pointer touch-manipulation text-xs"
                          >
                            {indiceQuestaoAtual + 1 < questoes.length
                              ? "PRÓXIMA QUESTÃO ➔"
                              : "CONCLUIR "}
                          </button>
                        </div>
                      </div>
                    )}
                  </form>
                ) : exibirBanco ? (
                  questoes.length > 0 ? (
                    questoes.map((q, index) => (
                      <div
                        key={q.id || index}
                        onClick={() => {
                          setQuestaoSelecionada(q);
                          setIndiceQuestaoAtual(index);
                          setAlternativaSelecionada("");
                          setRespostaEnviada(false);
                          setEnviandoResposta(false);
                          setResultadoUltimaResposta(null);
                          setTempoInicio(Date.now());
                        }}
                        className="bg-white dark:bg-slate-800 p-3 md:p-4 rounded-xl border-2 border-black dark:border-slate-700 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-none flex flex-col gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/80 touch-manipulation active:scale-[0.99] transition"
                      >
                        <div className="flex justify-between items-center gap-2">
                          <span className="text-[10px] md:text-xs font-black uppercase text-[#7B5CFA] dark:text-cyan-400 truncate">
                            {q.tema || "Questão de Português"}
                          </span>
                          <span className="bg-[#FFD700] dark:bg-amber-500 text-black text-[10px] font-black px-2 py-0.5 rounded border border-black dark:border-slate-700 shrink-0">
                            Resolver →
                          </span>
                        </div>
                        <div className="font-bold text-slate-800 dark:text-slate-100 text-xs md:text-sm line-clamp-2">
                          <ReactMarkdown components={{ p: "span" }}>
                            {q.enunciado || "Sem enunciado."}
                          </ReactMarkdown>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center font-bold text-slate-600 dark:text-slate-400 py-10">
                      Nenhuma questão encontrada no banco com esses filtros.
                    </div>
                  )
                ) : (
                  <>
                    {cursos.length > 0 ? (
                      cursos.map((curso) => {
                        const temAcesso = curso.temAcesso === true;

                        const precoFormatado = curso.preco
                          ? `R$ ${Number(curso.preco)
                              .toFixed(2)
                              .replace(".", ",")}`
                          : curso.valor
                          ? `R$ ${Number(curso.valor)
                              .toFixed(2)
                              .replace(".", ",")}`
                          : "R$ 97,00";

                        const precoNumVal = Number(
                          curso.preco || curso.valor || 97.0
                        );

                        const cursoFormatado = {
                          id: curso.id,
                          title:
                            curso.titulo || curso.nome || "Curso sem título",
                          description:
                            curso.descricao || "Sem descrição disponível.",
                          progress: temAcesso
                            ? curso.progresso !== undefined
                              ? curso.progresso
                              : curso.progressoGeral || 0
                            : 0,
                          comprado: temAcesso,
                          preco: precoFormatado,
                          precoNum: precoNumVal,
                          checkoutUrl:
                            curso.checkoutUrl || curso.linkPagamento || null,
                        };

                        return (
                          <div
                            key={curso.id}
                            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 transition mb-2"
                          >
                            <div className="flex-1 relative">
                              {!temAcesso && (
                                <div className="absolute top-2 right-2 z-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm text-slate-900 dark:text-slate-100 text-[10px] font-black px-2 py-0.5 rounded-md border border-slate-300 dark:border-slate-700 shadow-sm flex items-center gap-1">
                                  <span>🔒</span>
                                  <span>{precoFormatado}</span>
                                </div>
                              )}
                              <ModuleProgress
                                currentModule={cursoFormatado}
                                onAdquirir={() =>
                                  handleAdquirirCurso(cursoFormatado)
                                }
                              />
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center font-bold text-slate-600 dark:text-slate-400 py-10 text-xs">
                        Nenhum curso cadastrado no momento.
                      </div>
                    )}
                  </>
                )}
              </div>

              {exibirBanco && !questaoSelecionada && totalPages > 1 && (
                <div className="pt-3 border-t-2 border-black dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 px-3 py-2 rounded-xl mt-2">
                  <button
                    onClick={() => handleMudarPagina(paginaAtual - 1)}
                    disabled={isFirst || carregandoQuestoes}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black border-2 border-black dark:border-slate-700 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-none touch-manipulation transition ${
                      isFirst || carregandoQuestoes
                        ? "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed shadow-none"
                        : "bg-[#00D2DF] dark:bg-cyan-600 text-black dark:text-white hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none active:translate-x-1 active:translate-y-1 cursor-pointer"
                    }`}
                  >
                    ← Anterior
                  </button>
                  <span className="text-xs font-black text-slate-800 dark:text-slate-200">
                    Página {paginaAtual + 1}/{totalPages}
                  </span>

                  <button
                    onClick={() => handleMudarPagina(paginaAtual + 1)}
                    disabled={isLast || carregandoQuestoes}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black border-2 border-black dark:border-slate-700 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-none touch-manipulation transition ${
                      isLast || carregandoQuestoes
                        ? "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed shadow-none"
                        : "bg-[#7B5CFA] dark:bg-violet-600 text-white hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none active:translate-x-1 active:translate-y-1 cursor-pointer"
                    }`}
                  >
                    Próxima →
                  </button>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* CONTAINER 3 */}
        <div className="w-full lg:w-80 shrink-0 order-3 lg:order-1 flex flex-col gap-3">
          <button
            onClick={() => handleCarregarBancoQuestoes(0, filtrosAtivos)}
            disabled={carregandoQuestoes}
            className="bg-cyan-300 dark:bg-cyan-700 text-black dark:text-white border-2 border-black dark:border-slate-700 rounded-full py-2.5 px-4 text-center font-extrabold text-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none active:translate-x-1 active:translate-y-1 transition cursor-pointer touch-manipulation"
          >
            {carregandoQuestoes ? "CARREGANDO..." : "ABRIR BANCO DE QUESTÕES"}
          </button>

          <SidebarStats stats={userStats} className="w-full h-full" />

          {erroQuestoes && (
            <span className="text-xs font-bold text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-950 p-2 rounded border border-black dark:border-slate-700 text-center">
              {erroQuestoes}
            </span>
          )}
        </div>
      </main>

      <footer className="bg-[#F4EFE6] dark:bg-slate-950 py-4 text-center text-xs font-bold text-slate-700 dark:text-slate-400 flex justify-center gap-6 px-4 transition-colors">
        <a href="about" className="hover:underline">
          Sobre a Plataforma
        </a>
        <a href="terms" className="hover:underline">
          Termos
        </a>
      </footer>

      <RecomendacaoModal
        isOpen={modalRecomendacaoAberto}
        recomendacao={recomendacaoAtiva}
        questao={questaoRecomendada}
        carregandoQuestao={carregandoQuestaoRecomendada}
        alternativaSelecionada={alternativaRecomendada}
        onSelecionarAlternativa={setAlternativaRecomendada}
        onResponder={handleResponderRecomendacao}
        enviandoResposta={enviandoRespostaRecomendada}
        respostaEnviada={respostaRecomendadaEnviada}
        resultadoUltimaResposta={resultadoRecomendada}
        temProximaRecomendacao={recomendacoes.length > 0}
        onProximaRecomendacao={() => handleAbrirRecomendacao(recomendacoes[0])}
        onFechar={fecharModalRecomendacao}
        getAltIdentifier={getAltIdentifier}
      />

      <AlertModal
        isOpen={modalConfig.isOpen}
        type={modalConfig.type}
        message={modalConfig.message}
        onClose={() => setModalConfig((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}