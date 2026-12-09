import { AcessoUsuarioFields } from '../AcessoUsuarioFields';
import type { DadosUsuarioAdmin, EditarUsuarioInput, EmpresaDisponivel, funcoes_disponiveis, ResultadoEditarUsuario, EtapaDisponivel } from '../../../../types/admin.types';
import { useState } from 'react';
import { CheckCircle2, LoaderCircle, X } from 'lucide-react';
import { getErrorMessage } from '@/utils/obra/obra';

export function FormEditarUsuario({
  dados,
  etapas,
  empresas,
  funcoes,
  onClose,
  onSave,
}: {
  dados: DadosUsuarioAdmin;
  etapas: EtapaDisponivel[];
  empresas: EmpresaDisponivel[];
  funcoes: funcoes_disponiveis[];
  onClose: () => void;
  onSave: (input: EditarUsuarioInput) => Promise<ResultadoEditarUsuario>;
}) {
  const empresasParaEdicao = [
    ...empresas,
    ...dados.empresas.filter((empresa) => !empresas.some((disponivel) => disponivel.codigo_hetmo === empresa.codigo_hetmo))
      .map((empresa) => ({ ...empresa, cnpj: null, ativa: false, n_usuarios: 0 })),
  ];

  const [nome, setNome] = useState(dados.nome);
  const [email, setEmail] = useState(dados.email);
  const [telefone, setTelefone] = useState(dados.telefone ?? '');
  const [situacao, setSituacao] = useState<'ativo' | 'inativo'>(dados.ativo ? 'ativo' : 'inativo');
  const [funcao, setFuncao] = useState(() =>
    funcoes.find((item) => item.codigo === dados.funcao || item.nome === dados.funcao)?.codigo ?? dados.funcao,
  );
  const [master, setMaster] = useState(dados.master);
  const [acessoAdmin, setAcessoAdmin] = useState(dados.acesso_admin);
  const [decidePedidos, setDecidePedidos] = useState(dados.decide_pedidos);
  const [coord, setCoordValue] = useState(dados.coord ?? false);
  const [coordAlterada, setCoordAlterada] = useState(false);
  const [empresasSelecionadas, setEmpresasSelecionadas] = useState(() =>
    dados.master
      ? empresasParaEdicao.map((empresa) => empresa.codigo_hetmo)
      : dados.empresas.map((empresa) => empresa.codigo_hetmo),
  );
  const [etapasCompleto, setEtapasCompleto] = useState(() =>
    dados.master ? etapas.map((etapa) => etapa.codigo) : dados.etapas_completo,
  );
  const [etapasConsulta, setEtapasConsulta] = useState(() =>
    dados.master ? [] : dados.etapas_consulta,
  );
  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const setCoord = (value: boolean) => {
    setCoordValue(value);
    setCoordAlterada(true);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErro(null);
    setSalvando(true);
    try {
      await onSave({
        id: dados.id,
        nome: nome.trim(),
        email: email.trim().toLowerCase(),
        telefone: telefone === (dados.telefone ?? '') ? null : telefone.trim(),
        ativo: situacao === 'ativo',
        funcao,
        master,
        acesso_admin: acessoAdmin,
        decide_pedidos: decidePedidos,
        coord: coordAlterada ? coord : null,
        etapas_completo: etapasCompleto,
        etapas_consulta: etapasConsulta,
        empresas: master ? [] : empresasSelecionadas,
      });
      setSalvo(true);
    } catch (cause) {
      setErro(getErrorMessage(cause));
    } finally {
      setSalvando(false);
    }
  };

  if (salvo) {
    return (
      <div className="px-8 py-12 text-center">
        <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" aria-hidden="true" />
        <h2 id="modal-editar-usuario-titulo" className="text-2xl font-bold text-slate-900">Alterações salvas</h2>
        <p className="mt-2 text-sm text-slate-600">Os dados do usuário foram atualizados.</p>
        <button type="button" onClick={onClose} className="mt-7 px-6 py-2.5 bg-[#0052cc] text-white text-sm font-bold rounded-xl">
          Fechar
        </button>
      </div>
    );
  }

  return (
    <>
      <header className="flex items-center justify-between px-7 pt-6 pb-4 border-b border-slate-100">
        <div>
          <h2 id="modal-editar-usuario-titulo" className="text-xl font-bold text-slate-900">Editar usuário</h2>
          <p className="text-sm text-slate-500 mt-1">Atualize os dados, função e permissões de acesso.</p>
        </div>
        <button type="button" onClick={onClose} disabled={salvando} aria-label="Fechar" className="p-2 text-slate-400 rounded-xl">
          <X className="w-5 h-5" />
        </button>
      </header>
      <form onSubmit={handleSubmit} className="px-7 py-5 space-y-5 max-h-[calc(90vh-90px)] overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block text-sm font-semibold text-slate-700">
            Nome
            <input value={nome} onChange={(event) => setNome(event.target.value)} disabled={salvando} required className="mt-1.5 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-normal" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            E-mail
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} disabled={salvando} required className="mt-1.5 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-normal" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Situação
            <select value={situacao} onChange={(event) => setSituacao(event.target.value === 'ativo' ? 'ativo' : 'inativo')} disabled={salvando} className="mt-1.5 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-normal">
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
            </select>
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Telefone
            <input value={telefone} onChange={(event) => setTelefone(event.target.value)} disabled={salvando} autoComplete="tel" className="mt-1.5 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-normal" />
          </label>
        </div>

        <AcessoUsuarioFields
          funcoes={funcoes}
          etapas={etapas}
          empresas={empresasParaEdicao}
          funcao={funcao}
          setFuncao={setFuncao}
          master={master}
          setMaster={setMaster}
          acessoAdmin={acessoAdmin}
          setAcessoAdmin={setAcessoAdmin}
          decidePedidos={decidePedidos}
          setDecidePedidos={setDecidePedidos}
          coord={coord}
          setCoord={setCoord}
          empresasSelecionadas={empresasSelecionadas}
          setEmpresasSelecionadas={setEmpresasSelecionadas}
          etapasCompleto={etapasCompleto}
          etapasConsulta={etapasConsulta}
          setEtapasCompleto={setEtapasCompleto}
          setEtapasConsulta={setEtapasConsulta}
          disabled={salvando}
        />

        {erro && <p role="alert" className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">{erro}</p>}
        <footer className="flex justify-end gap-3 pt-1">
          <button type="button" onClick={onClose} disabled={salvando} className="px-5 py-2.5 text-sm font-semibold text-slate-600 rounded-xl">Cancelar</button>
          <button type="submit" disabled={salvando} className="flex items-center justify-center gap-2 min-w-40 px-5 py-2.5 bg-[#0052cc] text-white text-sm font-bold rounded-xl disabled:opacity-60">
            {salvando && <LoaderCircle className="w-4 h-4 animate-spin" />}
            {salvando ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </footer>
      </form>
    </>
  );
}