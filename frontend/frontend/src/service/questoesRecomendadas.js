import { API_URL } from "../config/api";

export const MOTIVOS_RECOMENDACAO_LABELS = {
  REVISAO: "Revisar assunto",
  REFORCO: "Praticar mais este assunto",
};

export function formatarMotivoRecomendacao(motivo) {
  return MOTIVOS_RECOMENDACAO_LABELS[motivo] || motivo;
}

export async function listarRecomendacoes(token, options = {}) {
  const { signal } = options;

  try {
    const response = await fetch(`${API_URL}/api/questoes/recomendacoes`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal,
    });

    const responseText = await response.text();
    const data = responseText ? JSON.parse(responseText) : [];

    if (!response.ok) {
      let defaultMessage = `Erro ao buscar recomendações (Status: ${response.status})`;

      if (response.status === 401) {
        defaultMessage = "Sessão expirada. Faça login novamente.";
      } else if (response.status === 403) {
        defaultMessage =
          "Seu perfil ou matrícula não possui acesso às recomendações de questões.";
      } else if (response.status >= 500) {
        defaultMessage =
          "Serviço de recomendações indisponível no momento. Tente novamente.";
      }

      const error = new Error(data.message || data.error || defaultMessage);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return Array.isArray(data) ? data : [];
  } catch (error) {
    if (error.name !== "AbortError") {
      console.error("Erro em listarRecomendacoes:", error);
    }
    throw error;
  }
}

export async function buscarQuestaoPorId(questaoId, token, options = {}) {
  const { signal } = options;

  try {
    const response = await fetch(`${API_URL}/api/questoes/${questaoId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal,
    });

    const responseText = await response.text();
    const data = responseText ? JSON.parse(responseText) : {};

    if (!response.ok) {
      let defaultMessage = `Erro ao carregar questão (Status: ${response.status})`;

      if (response.status === 401) {
        defaultMessage = "Sessão expirada. Faça login novamente.";
      } else if (response.status === 403) {
        defaultMessage =
          "Seu perfil ou matrícula não possui acesso a esta questão.";
      }

      const error = new Error(data.message || data.error || defaultMessage);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (error) {
    if (error.name !== "AbortError") {
      console.error("Erro em buscarQuestaoPorId:", error);
    }
    throw error;
  }
}

export const questoesRecomendadasService = {
  listarRecomendacoes,
  buscarQuestaoPorId,
  formatarMotivoRecomendacao,
  MOTIVOS_RECOMENDACAO_LABELS,
};