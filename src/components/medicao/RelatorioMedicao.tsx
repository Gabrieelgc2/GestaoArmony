import { formatTime } from '@/utils/DataConfig';
import { GaleriaFotos } from './GaleriaFotos';
import { useMedicao } from './MedicaoProvider';

export function RelatorioMedicao() {
  const {
    relatorioBruto,
    relatorioAgrupado,
    relatorioLoading,
    agruparRelatorio,
    setAgruparRelatorio,
  } = useMedicao();

  if (relatorioLoading) {
    return (
      <div className="py-10 text-center text-sm text-slate-500">
        Carregando relatório da medição...
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
        Esquadria por esquadria, com todas as medidas e opções preenchidas na
        versão do formulário usada, observações e fotos.
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
          {relatorioBruto.length} unidade(s) medida(s)
        </span>

        <label className="inline-flex items-center gap-2 text-xs text-slate-600">
          Mostrar
          <select
            value={agruparRelatorio ? '1' : '0'}
            onChange={(e) => setAgruparRelatorio(e.target.value === '1')}
            className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-800"
          >
            <option value="1">Unidades iguais agrupadas</option>
            <option value="0">Uma linha por unidade</option>
          </select>
        </label>
      </div>

      {!relatorioAgrupado.length ? (
        <div className="rounded-2xl border border-slate-200 py-10 text-center text-sm text-slate-500">
          Nenhuma unidade medida ainda nesta obra.
        </div>
      ) : (
        <div className="space-y-3">
          {relatorioAgrupado.map((grupo) => {
            const ref = grupo.unidades[0];
            const codigos = grupo.unidades.map((u) => u.codigo).join(' · ');
            const camposExibir = ref.campos.filter(
              (c) => c.c !== 'fotos' && c.c !== 'obs',
            );
            const obs = ref.respostas['obs'];
            const fotos = grupo.unidades.flatMap((u) =>
              u.fotos.map((foto) => ({
                foto,
                codigoUnidade: u.codigo,
              })),
            );

            return (
              <div
                key={grupo.chave}
                className="rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <b className="text-sm text-slate-900">{codigos}</b>
                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                    {grupo.tipologia_nome ?? 'Sem tipologia'} · v
                    {grupo.versao_formulario}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${grupo.unidades.length > 1
                        ? 'bg-blue-50 text-[#0052cc]'
                        : 'bg-slate-100 text-slate-600'
                      }`}
                  >
                    {grupo.unidades.length > 1
                      ? `${grupo.unidades.length} unidades iguais`
                      : 'unidade específica'}
                  </span>
                  <span className="ml-auto text-xs text-slate-500">
                    {ref.medida_por ? `Medido por ${ref.medida_por}` : ''}
                    {ref.medida_em ? ` · ${formatTime(ref.medida_em)}` : ''}
                  </span>
                </div>

                {ref.descricao && (
                  <p className="mt-1 text-xs text-slate-500">{ref.descricao}</p>
                )}

                <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                  {camposExibir.map((campo) => {
                    const def = ref.definicoes[campo.c];
                    const valor = ref.respostas[campo.c];
                    if (!def || !valor) return null;

                    return (
                      <div
                        key={campo.c}
                        className="border-b border-slate-100 pb-1"
                      >
                        <div className="text-[11px] text-slate-500">
                          {def.rotulo.replace(/\?$/, '')}
                          {def.unidade ? ` (${def.unidade})` : ''}
                        </div>
                        <div className="text-xs font-bold text-slate-900">
                          {valor}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {obs && (
                  <p className="mt-2 text-xs text-slate-600">
                    <b>Observações:</b> {obs}
                  </p>
                )}

                <GaleriaFotos fotos={fotos} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}