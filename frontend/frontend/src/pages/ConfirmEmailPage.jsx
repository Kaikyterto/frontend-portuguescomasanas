import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Logo from "../assets/logo-sem-fundo.png";
import { confirmarEmail, reenviarConfirmacaoEmail } from "../service/confirmEmail";

export default function ConfirmEmailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const hasRequested = useRef(false); // Evita dupla chamada no React StrictMode

  const [status, setStatus] = useState("loading"); // 'loading' | 'success' | 'error' | 'resend'
  const [message, setMessage] = useState("");

  // Estados para reenvio de e-mail de confirmação
  const [email, setEmail] = useState("");
  const [resendStatus, setResendStatus] = useState("idle"); // 'idle' | 'sending' | 'sent' | 'error'
  const [resendMessage, setResendMessage] = useState("");

  useEffect(() => {
    // Extrai o hash da URL (ex: "#token=XB6fxvnL_...") removendo o '#' inicial
    const hashString = location.hash.startsWith("#")
      ? location.hash.substring(1)
      : location.hash;

    const hashParams = new URLSearchParams(hashString);
    const token = hashParams.get("token");

    // Se não houver token na URL, exibe direto a opção de reenviar e-mail sem mensagem de erro
    if (!token || !token.trim()) {
      setStatus("resend");
      return;
    }

    if (hasRequested.current) return;
    hasRequested.current = true;

    const validarConta = async () => {
      try {
        await confirmarEmail(token.trim());
        setStatus("success");
        setMessage("E-mail confirmado com sucesso! Redirecionando para o login...");

        setTimeout(() => {
          navigate("/login");
        }, 3000);
      } catch (error) {
        setStatus("error");
        setMessage(error.message || "Token inválido, expirado ou já utilizado.");
      }
    };

    validarConta();
  }, [location.hash, navigate]);

  const handleResendEmail = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setResendStatus("error");
      setResendMessage("Digite seu endereço de e-mail para reenviar a confirmação.");
      return;
    }

    setResendStatus("sending");
    setResendMessage("");

    try {
      await reenviarConfirmacaoEmail(trimmedEmail);
      setResendStatus("sent");
      setResendMessage("Novo e-mail de confirmação enviado! Verifique sua caixa de entrada e spam.");
      setEmail("");
    } catch (error) {
      setResendStatus("error");
      setResendMessage(error.message || "Não foi possível reenviar o e-mail de confirmação.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1B63D6] via-[#2E8AF5] to-[#57C2FF] flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-7xl overflow-hidden rounded-3xl border-[3px] border-black bg-[#FDF9F1] shadow-[8px_8px_0px_#000] grid grid-cols-1 lg:grid-cols-[420px_1fr]">
        {/* Coluna Esquerda (Logo e Título) */}
        <div className="flex flex-col items-center justify-center border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-black bg-white px-6 py-10 sm:px-10 sm:py-14">
          <img
            src={Logo}
            alt="Português com Anas"
            className="w-44 sm:w-56 lg:w-72 mb-8 object-contain"
          />

          <h1 className="text-3xl sm:text-4xl font-extrabold text-center">
            Verificação
          </h1>

          <p className="mt-5 max-w-sm text-center text-gray-600 leading-7">
            Valide seu endereço de e-mail ou solicite um novo link de confirmação para liberar seu acesso.
          </p>
        </div>

        {/* Coluna Direita (Card de Status) */}
        <div className="flex items-center justify-center bg-gradient-to-br from-[#1B63D6] to-[#57C2FF] p-6 sm:p-10 lg:p-16">
          <div className="w-full max-w-md rounded-3xl border-[3px] border-black bg-[#FDF9F1] p-6 sm:p-8 lg:p-10 shadow-[6px_6px_0px_#000] text-center">

            {/* ESTADO: CARREGANDO */}
            {status === "loading" && (
              <div className="py-6 space-y-6">
                <div className="mx-auto h-14 w-14 animate-spin rounded-full border-[4px] border-black border-t-[#76D8F7]" />
                <h2 className="text-2xl sm:text-3xl font-black">
                  Confirmando e-mail...
                </h2>
                <p className="text-gray-600">
                  Aguarde um instante enquanto validamos seu token.
                </p>
              </div>
            )}

            {/* ESTADO: SUCESSO */}
            {status === "success" && (
              <div className="space-y-6">
                <h2 className="text-3xl sm:text-4xl font-black">
                  Tudo pronto!
                </h2>

                <div className="rounded-2xl border-[3px] border-black bg-[#4EFA94] p-4 font-bold text-black shadow-[4px_4px_0px_#000]">
                  {message}
                </div>

                <Link
                  to="/login"
                  className="block w-full rounded-full border-[3px] border-black bg-[#76D8F7] py-3 sm:py-4 text-lg sm:text-xl font-bold transition hover:scale-105 active:scale-95 shadow-[4px_4px_0px_#000] active:shadow-none"
                >
                  IR PARA O LOGIN AGORA
                </Link>
              </div>
            )}

            {/* ESTADO: SEM TOKEN (REENVIO DIRETO) OU ERRO NA VALIDAÇÃO */}
            {(status === "resend" || status === "error") && (
              <div className="space-y-6">
                <h2 className="text-3xl sm:text-4xl font-black">
                  {status === "error" ? "Ops! Algo deu errado" : "Confirmar e-mail"}
                </h2>

                {status === "error" && (
                  <div className="rounded-2xl border-[3px] border-black bg-[#FF6B6B] p-4 font-bold text-black shadow-[4px_4px_0px_#000]">
                    {message}
                  </div>
                )}

                <p className="text-sm text-gray-600">
                  {status === "error"
                    ? "Verifique se o link foi copiado corretamente ou solicite um novo e-mail de ativação abaixo."
                    : "Informe seu e-mail cadastrado abaixo para receber um novo link de confirmação."}
                </p>

                <form onSubmit={handleResendEmail} className="space-y-3 text-left">
                  <label htmlFor="resend-email" className="block text-sm font-bold text-black">
                    Seu e-mail cadastrado
                  </label>
                  <input
                    id="resend-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    disabled={resendStatus === "sending"}
                    className="w-full rounded-2xl border-[3px] border-black bg-white px-4 py-3 text-base font-medium text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-black disabled:opacity-60"
                  />

                  <button
                    type="submit"
                    disabled={resendStatus === "sending"}
                    className="w-full rounded-full border-[3px] border-black bg-[#FFD95A] py-3 text-base sm:text-lg font-extrabold text-black transition hover:scale-[1.02] active:scale-95 shadow-[4px_4px_0px_#000] active:shadow-none disabled:opacity-60 disabled:pointer-events-none"
                  >
                    {resendStatus === "sending" ? "REENVIANDO..." : "REENVIAR E-MAIL DE CONFIRMAÇÃO"}
                  </button>
                </form>

                {resendMessage && (
                  <div
                    className={`rounded-2xl border-[3px] border-black p-3 text-sm font-bold text-black shadow-[4px_4px_0px_#000] ${
                      resendStatus === "sent" ? "bg-[#4EFA94]" : "bg-[#FF6B6B]"
                    }`}
                  >
                    {resendMessage}
                  </div>
                )}

                <Link
                  to="/login"
                  className="block w-full rounded-full border-[3px] border-black bg-[#76D8F7] py-3 sm:py-4 text-lg sm:text-xl font-bold transition hover:scale-105 active:scale-95 shadow-[4px_4px_0px_#000] active:shadow-none"
                >
                  VOLTAR PARA O LOGIN
                </Link>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}