import { useState, useEffect, useCallback, useMemo } from 'react';
import rosarioData from '../data/rosario.json';
import { montarPassos, passoInicialDaDecada, decadaDoPasso, progressoPercentual } from '../lib/rosarioPassos';
import { ESTATISTICAS_INICIAIS, contarRosario, lerEmAndamento, normalizarEstatisticas } from '../lib/rosarioConclusao';

const STORAGE_KEY = 'rosario-data';

export default function useRosario() {
  // Estado principal
  const [misterioAtual, setMisterioAtual] = useState(null); // gozosos, dolorosos, gloriosos, luminosos
  const [passoAtual, setPassoAtual] = useState(0); // Posição atual no rosário
  const [emProgresso, setEmProgresso] = useState(false);
  const [pausado, setPausado] = useState(false);

  // Passos do mistério escolhido; a década é derivada do passo (nunca fica desatualizada)
  const passos = useMemo(
    () => (misterioAtual ? montarPassos(rosarioData, misterioAtual) : []),
    [misterioAtual]
  );
  const decadaAtual = decadaDoPasso(passos, passoAtual);
  const chegouAoFim = emProgresso && passos.length > 0 && passoAtual >= passos.length;
  // O terço que acabou já entrou nas estatísticas? (conta uma vez só, ao chegar ao fim)
  const [contabilizado, setContabilizado] = useState(false);

  // Intenções do caderno (ids) pelas quais este terço é rezado
  const [intencoes, setIntencoes] = useState([]);

  // Timer
  const [tempoInicio, setTempoInicio] = useState(null);
  const [tempoDecorrido, setTempoDecorrido] = useState(0);

  // Estatísticas
  const [estatisticas, setEstatisticas] = useState(ESTATISTICAS_INICIAIS);

  // Só grava depois de ler: sem isso, a gravação do primeiro render (e a do Strict Mode)
  // sobrescreve os dados salvos com o estado inicial vazio.
  const [carregado, setCarregado] = useState(false);

  // Carregar dados salvos do localStorage
  useEffect(() => {
    const dados = localStorage.getItem(STORAGE_KEY);
    if (dados) {
      try {
        const parsed = JSON.parse(dados);
        setEstatisticas(normalizarEstatisticas(parsed?.estatisticas));
        const andamento = lerEmAndamento(parsed);
        if (andamento) {
          setEmProgresso(true);
          setMisterioAtual(andamento.misterio);
          setPassoAtual(andamento.passo);
          setIntencoes(andamento.intencoes);
          setPausado(true); // Sempre retomar como pausado
          setTempoDecorrido(andamento.tempo);
        }
      } catch (e) {
        console.error('Erro ao carregar dados do rosário:', e);
      }
    }
    setCarregado(true);
  }, []);

  // Chegar ao fim já conta o terço, seja qual for o botão ou link usado para sair da tela.
  useEffect(() => {
    if (!chegouAoFim || contabilizado) return;
    setContabilizado(true);
    const agora = new Date().toISOString();
    setEstatisticas(prev => contarRosario(prev, misterioAtual, tempoDecorrido, agora));
  }, [chegouAoFim, contabilizado, misterioAtual, tempoDecorrido]);

  // Salvar progresso no localStorage
  useEffect(() => {
    if (!carregado) return;
    const dados = {
      estatisticas,
      emProgresso: emProgresso && !contabilizado, // terço contado não fica "em andamento"
      misterioAtual,
      decadaAtual,
      passoAtual,
      tempoDecorrido,
      pausado,
      intencoes
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
    } catch (e) {
      console.error('Erro ao salvar dados do rosário:', e);
    }
  }, [carregado, estatisticas, emProgresso, contabilizado, misterioAtual, decadaAtual, passoAtual, tempoDecorrido, pausado, intencoes]);

  // Timer
  useEffect(() => {
    let intervalo;
    if (emProgresso && !chegouAoFim && !pausado && tempoInicio) {
      intervalo = setInterval(() => {
        setTempoDecorrido(Math.floor((Date.now() - tempoInicio) / 1000));
      }, 1000);
    }
    return () => {
      if (intervalo) clearInterval(intervalo);
    };
  }, [emProgresso, chegouAoFim, pausado, tempoInicio]);

  // Iniciar rosário com um mistério específico
  const iniciarRosario = useCallback((tipoMisterio, idsIntencoes = []) => {
    setMisterioAtual(tipoMisterio);
    setIntencoes(idsIntencoes);
    setPassoAtual(0);
    setContabilizado(false);
    setEmProgresso(true);
    setPausado(false);
    setTempoInicio(Date.now());
    setTempoDecorrido(0);
  }, []);

  // Retomar rosário pausado
  const retomar = useCallback(() => {
    setPausado(false);
    setTempoInicio(Date.now() - (tempoDecorrido * 1000));
  }, [tempoDecorrido]);

  // Pausar rosário
  const pausar = useCallback(() => {
    setPausado(true);
  }, []);

  // Avançar para o próximo passo
  const avancar = useCallback(() => {
    setPassoAtual(prev => Math.min(prev + 1, passos.length));
  }, [passos.length]);

  // Voltar para o passo anterior
  const voltar = useCallback(() => {
    setPassoAtual(prev => Math.max(0, prev - 1));
  }, []);

  // Ir para uma década específica
  const irParaDecada = useCallback((numeroDecada) => {
    setPassoAtual(passoInicialDaDecada(passos, numeroDecada));
  }, [passos]);

  // Encerrar: volta à escolha dos mistérios (no meio do terço, descarta o andamento)
  const encerrar = useCallback(() => {
    setEmProgresso(false);
    setContabilizado(false);
    setPausado(false);
    setMisterioAtual(null);
    setIntencoes([]);
    setPassoAtual(0);
    setTempoInicio(null);
    setTempoDecorrido(0);
  }, []);

  // Resetar estatísticas
  const resetarEstatisticas = useCallback(() => {
    setEstatisticas(ESTATISTICAS_INICIAIS);
  }, []);

  // Obter mistério do dia baseado no dia da semana
  const getMisterioDoDia = useCallback(() => {
    const diasDaSemana = {
      0: 'gloriosos',    // Domingo
      1: 'gozosos',      // Segunda
      2: 'dolorosos',    // Terça
      3: 'gloriosos',    // Quarta
      4: 'luminosos',    // Quinta
      5: 'dolorosos',    // Sexta
      6: 'gozosos'       // Sábado
    };
    const hoje = new Date().getDay();
    return diasDaSemana[hoje];
  }, []);

  // Formatar tempo decorrido
  const formatarTempo = useCallback((segundos) => {
    const minutos = Math.floor(segundos / 60);
    const segs = segundos % 60;
    return `${minutos.toString().padStart(2, '0')}:${segs.toString().padStart(2, '0')}`;
  }, []);

  // Calcular porcentagem de progresso
  const calcularProgresso = useCallback(
    () => progressoPercentual(passos, passoAtual),
    [passos, passoAtual]
  );

  return {
    // Estado
    misterioAtual,
    decadaAtual,
    passoAtual,
    passos,
    emProgresso,
    pausado,
    intencoes,
    tempoDecorrido,
    estatisticas,

    // Ações
    iniciarRosario,
    retomar,
    pausar,
    avancar,
    voltar,
    irParaDecada,
    encerrar,
    resetarEstatisticas,

    // Utilidades
    getMisterioDoDia,
    formatarTempo,
    calcularProgresso
  };
}
