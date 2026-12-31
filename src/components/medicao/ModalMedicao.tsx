import { useEffect, useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import type { AbaMedicao } from '@/types/medicao.types';
import { useMedicao } from './MedicaoProvider';
import { ItensAMedir } from './ItensAMedir';
import { RelatorioMedicao } from './RelatorioMedicao';
import { ItensETipologias } from '@/pages/Coordenador/Modais/Itens/ItensETipologias';
import type { ObraItensTipologias } from '@/types/coordenador.types';

interface ModalMedicaoProps {
  obraNumero?: string | null;
  cliente?: string | null;
  empresa?: string | null;
  obraItensTipologias?: ObraItensTipologias | null;
  podeVer: boolean;
  podeMedir: boolean;
  podeCoordenar: boolean;
  onNotify?: (message: string) => void;
}

export function ModalMedicao({
  obraNumero,
  cliente,
  empresa,
  podeVer,
  podeMedir,
  podeCoordenar,
  obraItensTipologias,
  onNotify,
}: ModalMedicaoProps) {
  const {
    obra,
    aba,
    setAba,
    fecharMedicao,
    itens,
    podeConfirmarExecucao,
    confirmarExecucao,
    ocupado,
    erro,
    limparErro,
  } = useMedicao();

  const [confirmandoExecucao, setConfirmandoExecucao] = useState(false);
  const [observacaoExecucao, setObservacaoExecucao] = useState('');

  const abas: { id: AbaMedicao; label: string }[] = [
    ...(podeMedir ? [{ id: 'medir' as const, label: 'Itens a medir' }] : []),
    ...(podeCoordenar ? [{ id: 'itens' as const, label: 'Itens e tipologias' }] : []),
    ...(podeVer ? [{ id: 'medido' as const, label: 'Relatório da medição' }] : []),
  ];

  // Garante que a aba ativa é permitida para o perfil atual
  useEffect(() => {
    if (
      obra !== null &&
      abas.length > 0 &&
      !abas.some((a) => a.id === aba)
    ) {
      setAba(abas[0].id);
    }
  }, [obra, aba, abas, setAba]);

  if (obra === null) return null;

  const totalUnidades = itens.reduce((acc, i) => acc + i.quantidade, 0);
  const totalMedidas = itens.reduce((acc, i) => acc + i.n_medidas, 0);
  const semTipologia = itens.filter((i) => i.tipologia_id === null).length;

  const handleConfirmarExecucao = async () => {
    const res = await confirmarExecucao(observacaoExecucao);
    setConfirmandoExecucao(false);
    setObservacaoExecucao('');
    onNotify?.(
      res.estado === 'total'
        ? `Execução confirmada (total: ${res.n_total} unidades).`
        : `Execução confirmada (parcial: ${res.n_medidas} de ${res.n_total} unidades).`,
    );
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 p-3 sm:p-4">
      <div className="flex h-[min(760px,94vh)] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 bg-slate-50 px-5 py-3.5">
          <div className="min-w-48 flex-1">
            <h2 className="text-base font-bold text-slate-900">
              Medição · obra {obraNumero ?? obra}
            </h2>
            {(cliente || empresa) && (
              <p className="text-xs text-slate-500">
                {[cliente, empresa].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>

          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
              totalMedidas === 0
                ? 'bg-slate-200 text-slate-700'
                : totalMedidas === totalUnidades
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-amber-100 text-amber-800'
            }`}
          >
            {totalMedidas === 0
              ? 'Medição não iniciada'
              : totalMedidas === totalUnidades
                ? `Medição total · ${totalUnidades} unidades`
                : `Medição parcial · ${totalMedidas} de ${totalUnidades} unidades`}
          </span>

          {podeCoordenar && semTipologia > 0 && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              {semTipologia} sem tipologia
            </span>
          )}

          <button
            type="button"
            onClick={fecharMedicao}
            aria-label="Fechar"
            className="rounded-full p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1 border-b border-slate-200 px-4">
          {abas.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                limparErro();
                setAba(item.id);
              }}
              className={`border-b-3 px-3.5 py-2.5 text-sm font-bold transition-colors ${
                aba === item.id
                  ? 'border-[#0052cc] text-[#0052cc]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {erro && (
          <div className="mx-5 mt-3 flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            <span>{erro}</span>
            <button
              type="button"
              onClick={limparErro}
              className="font-bold underline"
            >
              fechar
            </button>
          </div>
        )}

        {/* Corpo */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {aba === 'medir' && podeMedir && <ItensAMedir onNotify={onNotify} />}
          {aba === 'itens' && podeCoordenar && obraItensTipologias && (
            <ItensETipologias
              obra={obraItensTipologias}
              onNotify={onNotify}
            />
          )}
          {aba === 'medido' && podeVer && <RelatorioMedicao />}
        </div>

        
        {podeMedir && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3">
            <span className="text-xs text-slate-500">
              {podeConfirmarExecucao
                ? 'Confirme a execução da visita após salvar as medições.'
                : 'Meça pelo menos uma unidade nova para confirmar a execução.'}
            </span>
            <button
              type="button"
              disabled={!podeConfirmarExecucao || ocupado}
              onClick={() => setConfirmandoExecucao(true)}
              className="inline-flex h-9 items-center gap-2 rounded-full bg-[#0052cc] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#0044ad] disabled:opacity-45"
            >
              <CheckCircle2 className="h-4 w-4" />
              Confirmar execução da medição
            </button>
          </div>
        )}
      </div>

      {confirmandoExecucao && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">
              Confirmar a execução da medição?
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Obra <b>{obraNumero ?? obra}</b> · {totalMedidas} de {totalUnidades}{' '}
              unidades medidas.
            </p>
            <label className="mt-3 block text-xs font-bold text-slate-700">
              Observação (opcional)
            </label>
            <textarea
              rows={2}
              value={observacaoExecucao}
              onChange={(e) => setObservacaoExecucao(e.target.value)}
              placeholder="Ex.: faltou acesso ao apartamento 202..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0052cc] focus:outline-hidden"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                disabled={ocupado}
                onClick={() => setConfirmandoExecucao(false)}
                className="h-9 rounded-full border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Voltar
              </button>
              <button
                type="button"
                disabled={ocupado}
                onClick={handleConfirmarExecucao}
                className="h-9 rounded-full bg-[#0052cc] px-4 text-sm font-semibold text-white hover:bg-[#0044ad] disabled:opacity-45"
              >
                Confirmar execução
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}