import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { contasDoPasso, rotuloDoPasso } from '../../lib/rosarioContas';

const COR_CONTA = {
  feita: 'bg-secondary-400 border-secondary-300',
  atual: 'bg-white border-white scale-125 shadow-[0_0_14px_rgba(255,255,255,0.8)]',
  pendente: 'bg-transparent border-white/40',
};

/**
 * Rosário em tela cheia, uma conta por vez: texto grande, contas da década,
 * Anterior/Próximo e teclado (← → espaço Esc). Só apresenta; o estado vem do useRosario.
 */
export default function ModoContemplativo({
  passos, passoAtual, cor, nomeMisterio, oferecidas = [], tempo, pausado,
  onAvancar, onVoltar, onPausar, onRetomar, onSair,
}) {
  const raiz = useRef(null);
  const passo = passos[passoAtual];
  const contas = contasDoPasso(passos, passoAtual);
  const rotulo = rotuloDoPasso(passos, passoAtual);

  // Foco no diálogo, rolagem da página travada, tela acesa (quando o navegador permite)
  useEffect(() => {
    const anterior = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    raiz.current?.focus();
    let trava = null;
    let ativo = true;
    const pedir = async () => {
      try {
        if (ativo && 'wakeLock' in navigator && document.visibilityState === 'visible') {
          trava = await navigator.wakeLock.request('screen');
        }
      } catch { /* sem wake lock: segue normalmente */ }
    };
    pedir();
    document.addEventListener('visibilitychange', pedir);
    return () => {
      ativo = false;
      document.removeEventListener('visibilitychange', pedir);
      trava?.release?.().catch(() => {});
      document.body.style.overflow = overflow;
      anterior?.focus?.();
    };
  }, []);

  // Teclado: setas navegam; espaço/Enter avançam quando nada mais tem o foco
  useEffect(() => {
    const aoTeclar = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') { onSair(); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); onAvancar(); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); onVoltar(); return; }
      if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest?.('button, a')) {
        e.preventDefault();
        onAvancar();
      }
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [onAvancar, onVoltar, onSair]);

  if (!passo) return null;
  const ehMisterio = passo.tipo === 'misterio';
  const botao = 'min-h-[56px] min-w-[56px] rounded-2xl px-5 font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

  return (
    <div
      ref={raiz}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`Rosário contemplativo: ${nomeMisterio}`}
      className="fixed inset-0 z-[60] flex flex-col bg-neutral-900 text-white outline-none"
      style={{ backgroundImage: `radial-gradient(circle at 50% 0%, ${cor}55, transparent 60%)` }}
    >
      <header className="flex items-center justify-between gap-3 px-4 pt-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold" style={{ color: '#fff' }}>{nomeMisterio}</p>
          <p className="text-xs text-white/70" aria-live="off">
            {pausado ? 'Pausado' : tempo}
          </p>
          {oferecidas.length > 0 && (
            <p className="truncate text-xs text-secondary-300">Por: {oferecidas.join(' · ')}</p>
          )}
        </div>
        <button type="button" onClick={onSair} aria-label="Sair do modo contemplativo (Esc)"
          className={`${botao} bg-white/10 hover:bg-white/20`}>
          ✕ Sair
        </button>
      </header>

      <div className="px-4 pt-3">
        <div className="mx-auto h-1.5 max-w-xl overflow-hidden rounded-full bg-white/15"
          role="progressbar" aria-valuemin={0} aria-valuemax={passos.length} aria-valuenow={passoAtual}
          aria-label="Progresso do rosário">
          <div className="h-full rounded-full bg-secondary-400 transition-all"
            style={{ width: `${Math.round((passoAtual / passos.length) * 100)}%` }} />
        </div>
      </div>

      <main className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-6 text-center">
        <AnimatePresence mode="wait">
          <motion.div key={passoAtual}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }} className="w-full max-w-xl">
            <h2 className="font-serif text-3xl font-bold md:text-4xl" aria-live="polite">{rotulo}</h2>
            {ehMisterio ? (
              <>
                <p className="mt-3 text-xl font-semibold text-secondary-300">{passo.misterio.titulo}</p>
                <p className="mt-5 text-lg italic leading-relaxed text-white/90">{passo.misterio.reflexao}</p>
                <p className="mt-5 text-sm font-semibold text-secondary-300">Fruto: {passo.misterio.fruto}</p>
              </>
            ) : (
              <>
                {passo.intencao && (
                  <p className="mt-3 text-sm font-semibold text-secondary-300">Intenção: {passo.intencao}</p>
                )}
                <p className="mt-5 text-xl leading-relaxed md:text-2xl">{passo.oracao.texto}</p>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {contas.length > 0 && (
          <div className="mt-8 flex flex-wrap justify-center gap-2.5" role="img"
            aria-label={`${contas.filter((c) => c.estado === 'feita').length} de ${contas.length} contas rezadas`}>
            {contas.map((c, n) => (
              <span key={n} className={`h-4 w-4 rounded-full border-2 transition-all ${COR_CONTA[c.estado]}`} />
            ))}
          </div>
        )}
      </main>

      <footer className="px-4 pb-6 pt-2" style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}>
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <button type="button" onClick={onVoltar} disabled={passoAtual === 0}
            aria-label="Passo anterior (←)" className={`${botao} bg-white/10 hover:bg-white/20 disabled:opacity-40`}>
            ←
          </button>
          <button type="button" onClick={pausado ? onRetomar : onPausar}
            aria-label={pausado ? 'Retomar' : 'Pausar'} className={`${botao} bg-white/10 hover:bg-white/20`}>
            {pausado ? '▶' : '❚❚'}
          </button>
          <button type="button" onClick={onAvancar} aria-label="Próximo passo (→ ou espaço)"
            className={`${botao} flex-1 text-lg text-neutral-900 hover:brightness-110`}
            style={{ backgroundColor: '#f2d48a' }}>
            Próximo →
          </button>
        </div>
        <p className="mt-3 hidden text-center text-xs text-white/60 md:block">
          Teclado: → ou espaço avança · ← volta · Esc sai
        </p>
      </footer>
    </div>
  );
}
