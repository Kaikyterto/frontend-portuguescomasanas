const MOTIVOS_LABELS = {
  REVISAO: 'Revisar assunto',
  REFORCO: 'Praticar mais este assunto',
};

export function formatarMotivos(motivos = []) {
  return motivos.map((motivo) => MOTIVOS_LABELS[motivo] || motivo);
}

export async function buscarRecomendacoesQuestoes({ baseUrl = '', token, signal } = {}) {
  const response = await fetch(`${baseUrl}/api/questoes/recomendacoes`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    signal,
  });

  if (response.status === 401) {
    const error = new Error('Sessão expirada. Faça login novamente.');
    error.code = 'UNAUTHORIZED';
    error.status = 401;
    throw error;
  }

  if (response.status === 403) {
    const error = new Error('Seu perfil ou matrícula não possui acesso às recomendações.');
    error.code = 'FORBIDDEN';
    error.status = 403;
    throw error;
  }

  if (!response.ok) {
    const error = new Error('Não foi possível carregar as recomendações no momento.');
    error.code = 'SERVER_ERROR';
    error.status = response.status;
    throw error;
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    return [];
  }

  return data.map((item) => ({
    ...item,
    motivosLabels: formatarMotivos(item.motivos),
  }));
}

export async function buscarQuestaoPorId(questaoId, { baseUrl = '', token, signal } = {}) {
  const response = await fetch(`${baseUrl}/api/questoes/${questaoId}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    signal,
  });

  if (response.status === 401) {
    const error = new Error('Sessão expirada. Faça login novamente.');
    error.code = 'UNAUTHORIZED';
    error.status = 401;
    throw error;
  }

  if (response.status === 403) {
    const error = new Error('Você não tem permissão para acessar esta questão.');
    error.code = 'FORBIDDEN';
    error.status = 403;
    throw error;
  }

  if (!response.ok) {
    const error = new Error('Não foi possível carregar a questão.');
    error.code = 'SERVER_ERROR';
    error.status = response.status;
    throw error;
  }

  return response.json();
}