import { useState, useEffect } from "react";
import { Download, Share, PlusSquare, X } from "lucide-react";
import { usePwaInstall } from "../hooks/usePwaInstall";

const DISMISS_KEY = "pwa_install_dismissed_at";
const DISMISS_DAYS = 7;

export function PwaInstallPrompt() {
  const { canInstall, isIos, isInstalled, promptInstall } = usePwaInstall();
  const [dismissed, setDismissed] = useState(true);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(DISMISS_KEY);
    if (!saved) {
      setDismissed(false);
      return;
    }
    const elapsedDays = (Date.now() - Number(saved)) / (1000 * 60 * 60 * 24);
    if (elapsedDays >= DISMISS_DAYS) {
      setDismissed(false);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setDismissed(true);
    setShowIosGuide(false);
  };

  if (isInstalled || dismissed) return null;
  if (!canInstall && !isIos) return null;

  return (
    <>
      <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-2xl border-2 border-black bg-white p-4 shadow-[4px_4px_0px_0px_#000000]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/pwa-192x192.png"
              alt="Português com as Anas"
              className="h-12 w-12 rounded-xl border-2 border-black object-cover"
            />
            <div>
              <p className="text-sm font-bold text-slate-900">
                Instale o app Português com as Anas
              </p>
              <p className="text-xs text-slate-600">
                Acesse suas aulas direto da tela inicial, mais rápido e em tela cheia.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Fechar aviso de instalação"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={handleDismiss}
            className="rounded-xl border-2 border-black bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800 transition hover:bg-slate-200"
          >
            Agora não
          </button>

          {canInstall ? (
            <button
              type="button"
              onClick={promptInstall}
              className="flex items-center gap-1.5 rounded-xl border-2 border-black bg-amber-300 px-3.5 py-1.5 text-xs font-bold text-slate-900 shadow-[2px_2px_0px_0px_#000000] transition active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
            >
              <Download className="h-3.5 w-3.5" />
              Instalar app
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowIosGuide(true)}
              className="flex items-center gap-1.5 rounded-xl border-2 border-black bg-amber-300 px-3.5 py-1.5 text-xs font-bold text-slate-900 shadow-[2px_2px_0px_0px_#000000] transition active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
            >
              Como instalar
            </button>
          )}
        </div>
      </div>

      {showIosGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-2xl border-2 border-black bg-white p-5 shadow-[6px_6px_0px_0px_#000000]">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Instalar no iPhone ou iPad
              </h3>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                aria-label="Fechar instruções"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ol className="mt-4 space-y-3 text-sm text-slate-700">
              <li className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-black bg-amber-300 text-xs font-bold">
                  1
                </span>
                <span>
                  Toque no botão{" "}
                  <strong className="inline-flex items-center gap-1 text-slate-900">
                    Compartilhar <Share className="h-4 w-4" />
                  </strong>{" "}
                  na barra do Safari.
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-black bg-amber-300 text-xs font-bold">
                  2
                </span>
                <span>
                  Role para baixo e toque em{" "}
                  <strong className="inline-flex items-center gap-1 text-slate-900">
                    Adicionar à Tela de Início <PlusSquare className="h-4 w-4" />
                  </strong>
                  .
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-black bg-amber-300 text-xs font-bold">
                  3
                </span>
                <span>
                  Toque em <strong className="text-slate-900">Adicionar</strong> no canto superior direito.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="mt-5 w-full rounded-xl border-2 border-black bg-amber-300 py-2 text-sm font-bold text-slate-900 shadow-[3px_3px_0px_0px_#000000]"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
}