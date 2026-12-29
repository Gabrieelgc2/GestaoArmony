import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { PermissionCheck } from './PermissionCheck';
import type { AcessoUsuarioFieldsProps } from '@/types/acessousuario';

export function AcessoUsuarioFields({
  funcoes,
  etapas,
  empresas,
  acesso,
  onChange,
  disabled,
}: AcessoUsuarioFieldsProps) {
  const [buscaEmpresa, setBuscaEmpresa] = useState('');

  const empresasFiltradas = useMemo(() => {
    const busca = buscaEmpresa.trim().toLocaleLowerCase();
    return empresas.filter((empresa) => empresa.nome.toLocaleLowerCase().includes(busca));
  }, [buscaEmpresa, empresas]);

  const todasEmpresasSelecionadas =
    empresas.length > 0 &&
    empresas.every((empresa) => acesso.empresasSelecionadas.includes(empresa.codigo_hetmo));

  const atualizarNivelEtapa = (codigo: string, nivel: 'nenhuma' | 'consulta' | 'completo') => {
    onChange({
      etapasCompleto: [
        ...acesso.etapasCompleto.filter((etapa) => etapa !== codigo),
        ...(nivel === 'completo' ? [codigo] : []),
      ],
      etapasConsulta: [
        ...acesso.etapasConsulta.filter((etapa) => etapa !== codigo),
        ...(nivel === 'consulta' ? [codigo] : []),
      ],
    });
  };

  return (
    <>
      <label className="grid gap-1 text-sm font-semibold text-slate-700">
        Função
        <select
          required
          value={acesso.funcao}
          onChange={(event) => onChange({ funcao: event.target.value })}
          disabled={disabled}
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-normal"
        >
          <option value="">Selecione uma função</option>
          {funcoes.map((item) => (
            <option key={item.codigo} value={item.codigo}>
              {item.nome}
            </option>
          ))}
        </select>
      </label>

      <fieldset>
        <legend className="text-sm font-bold text-slate-800">Acessos e permissões</legend>
        <div className="mt-2 flex flex-wrap gap-3">
          <PermissionCheck
            label="Master"
            checked={acesso.master}
            onChange={(value) => {
              if (value) {
                onChange({
                  master: true,
                  acessoAdmin: true,
                  decidePedidos: true,
                  coord: true,
                  empresasSelecionadas: empresas.map((empresa) => empresa.codigo_hetmo),
                  etapasCompleto: etapas.map((etapa) => etapa.codigo),
                  etapasConsulta: [],
                });
              } else {
                onChange({ master: false });
              }
            }}
            disabled={disabled}
          />

          <PermissionCheck
            label="Acesso administrativo"
            checked={acesso.acessoAdmin || acesso.master}
            onChange={(value) => onChange({ acessoAdmin: value })}
            disabled={disabled || acesso.master}
          />

          <PermissionCheck
            label="Decide pedidos"
            checked={acesso.decidePedidos || acesso.master}
            onChange={(value) => onChange({ decidePedidos: value })}
            disabled={disabled || acesso.master}
          />

          <PermissionCheck
            label="Coordenação técnica"
            checked={acesso.coord || acesso.master}
            onChange={(value) => onChange({ coord: value })}
            disabled={disabled || acesso.master}
          />
        </div>
      </fieldset>

      <fieldset>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <legend className="text-sm font-bold text-slate-800">Empresas</legend>
          <button
            type="button"
            disabled={disabled || acesso.master || empresas.length === 0}
            onClick={() => {
              onChange({
                empresasSelecionadas: todasEmpresasSelecionadas
                  ? []
                  : empresas.map((empresa) => empresa.codigo_hetmo),
              });
            }}
            className="text-xs font-semibold text-blue-700 disabled:text-slate-400"
          >
            {todasEmpresasSelecionadas ? 'Desmarcar todas' : 'Marcar todas'}
          </button>
        </div>

        <div className="relative my-2 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Buscar empresas"
            placeholder="Buscar empresas"
            autoComplete="off"
            value={buscaEmpresa}
            onChange={(event) => setBuscaEmpresa(event.target.value)}
            disabled={disabled}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm"
          />
        </div>

        {acesso.master && (
          <p className="mb-2 text-xs text-slate-500">Master tem acesso a todas as empresas.</p>
        )}

        <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100">
          {empresasFiltradas.map((empresa) => {
            const selecionada = acesso.empresasSelecionadas.includes(empresa.codigo_hetmo);
            return (
              <label key={empresa.codigo_hetmo} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={selecionada}
                  onChange={() =>
                    onChange({
                      empresasSelecionadas: selecionada
                        ? acesso.empresasSelecionadas.filter((codigo) => codigo !== empresa.codigo_hetmo)
                        : [...acesso.empresasSelecionadas, empresa.codigo_hetmo],
                    })
                  }
                  disabled={disabled || acesso.master}
                  className="accent-[#0052cc]"
                />
                <span>
                  {empresa.nome}
                  {!empresa.ativa && ' (Inativa)'}
                </span>
              </label>
            );
          })}
          {!empresasFiltradas.length && (
            <p className="p-4 text-sm text-slate-500">Nenhuma empresa encontrada.</p>
          )}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-bold text-slate-800">Etapas</legend>
        {acesso.master && (
          <p className="mt-1 text-xs text-slate-500">Master tem acesso completo a todas as etapas.</p>
        )}
        <div className="mt-2 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-3 py-2">Etapa</th>
                <th className="px-3 py-2 text-center">Não vê</th>
                <th className="px-3 py-2 text-center">Consulta</th>
                <th className="px-3 py-2 text-center">Acesso completo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {etapas.map((etapa) => {
                const nivel = acesso.etapasCompleto.includes(etapa.codigo)
                  ? 'completo'
                  : acesso.etapasConsulta.includes(etapa.codigo)
                    ? 'consulta'
                    : 'nenhuma';
                return (
                  <tr key={etapa.codigo}>
                    <th scope="row" className="px-3 py-2 font-medium text-slate-700">
                      {etapa.nome}
                    </th>
                    {(['nenhuma', 'consulta', 'completo'] as const).map((value) => (
                      <td key={value} className="px-3 py-2 text-center">
                        <input
                          type="radio"
                          name={`etapa-${etapa.codigo}`}
                          aria-label={`${etapa.nome}: ${
                            value === 'nenhuma'
                              ? 'Não vê'
                              : value === 'consulta'
                                ? 'Consulta'
                                : 'Acesso completo'
                          }`}
                          checked={nivel === value}
                          onChange={() => atualizarNivelEtapa(etapa.codigo, value)}
                          disabled={disabled || acesso.master}
                          className="accent-[#0052cc]"
                        />
                      </td>
                    ))}
                  </tr>
                );
              })}
              {!etapas.length && (
                <tr>
                  <td colSpan={4} className="px-3 py-4 text-center text-slate-500">
                    Nenhuma etapa disponível.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </fieldset>
    </>
  );
}