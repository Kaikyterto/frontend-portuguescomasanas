const MOTIVOS_LABELS = {
  REVISAO: "Revisar assunto",
  REFORCO: "Praticar mais este assunto",
};

export function formatarMotivos(motivos = []) {
  return motivos.map((motivo) => MOTIVOS_LABELS[motivo] || motivo);
}

function isJsonContentType(contentType = "") {
  const normalized = contentType.toLowerCase();
  return (
    normalized.includes("application/json") || normalized.includes("+json")
  );
}

export async function buscarRecomendacoesQuestoes({
  baseUrl = "",
  token,
  signal,
} = {}) {
  const normalizedBase = baseUrl.replace(/\/+$/, "");
  const url = `${normalizedBase}/api/questoes/recomendacoes`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
    signal,
  });

  if (response.status === 401) {
    const error = new Error("Sessão expirada. Faça login novamente.");
    error.code = "UNAUTHORIZED";
    error.status = 401;
    throw error;
  }

  if (response.status === 403) {
    const error = new Error(
      "Seu perfil ou matrícula não possui acesso às recomendações."
    );
    error.code = "FORBIDDEN";
    error.status = 403;
    throw error;
  }

  const contentType = response.headers.get("content-type") || "";
  const rawText = await response.text();

  if (!response.ok) {
    const error = new Error(
      `Falha (${response.status}) ao buscar recomendações.`
    );
    error.code = "SERVER_ERROR";
    error.status = response.status;
    throw error;
  }

  if (!isJsonContentType(contentType)) {
    const preview = rawText.trim().slice(0, 80);
    const error = new Error(
      `Resposta inválida do servidor em ${url} (${contentType || "sem content-type"}): ${preview}`
    );
    error.code = "INVALID_RESPONSE";
    error.status = response.status;
    throw error;
  }

  const data = rawText ? JSON.parse(rawText) : [];

  if (!Array.isArray(data)) {
    return [];
  }

  return data.map((item) => ({
    ...item,
    motivosLabels: formatarMotivos(item.motivos),
  }));
}