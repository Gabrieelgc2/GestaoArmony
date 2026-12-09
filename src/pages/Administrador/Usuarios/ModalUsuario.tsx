import React, { useEffect, useState } from 'react';
import { CheckCircle2, LoaderCircle, X } from 'lucide-react';
import type {
  EmpresaDisponivel,
  EtapaDisponivel,
  funcoes_disponiveis,
  NovoUsuarioInput,
  ResultadoSalvarUsuario,
} from '../../../types/admin.types';
import {
  carregarEmpresasDisponiveis,
  carregarEtapasDisponiveis,
  carregarFuncoesDisponiveis,
} from '../useDados';
import { getErrorMessage } from '@/utils/obra/obra';
import { AcessoUsuarioFields } from './AcessoUsuarioFields';

interface ModalUsuarioProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (usuario: NovoUsuarioInput) => Promise<ResultadoSalvarUsuario>;
}

export const ModalUsuario: React.FC<ModalUsuarioProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [situacao, setSituacao] = useState('');
  const [funcao, setFuncao] = useState('');
  const [funcoes, setFuncoes] = useState<funcoes_disponiveis[]>([]);
  const [empresas, setEmpresas] = useState<EmpresaDisponivel[]>([]);
  const [master, setMaster] = useState(false);
  const [acessoAdmin, setAcessoAdmin] = useState(false);
  const [decidePedidos, setDecidePedidos] = useState(false);
  const [coord, setCoord] = useState(false);
  const [empresasSelecionadas, setEmpresasSelecionadas] = useState<number[]>([]);
  const [etapas, setEtapas] = useState<EtapaDisponivel[]>([]);
  const [etapasCompleto, setEtapasCompleto] = useState<string[]>([]);
  const [etapasConsulta, setEtapasConsulta] = useState<string[]>([]);
  const [etapasCarregadas, setEtapasCarregadas] = useState(false);
  const [carregandoDados, setCarregandoDados] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    (async () => {
      try {
        const availableFunctions = await carregarFuncoesDisponiveis();
        const availableStages = await carregarEtapasDisponiveis();
        const availableCompanies = await carregarEmpresasDisponiveis();
        if (active) {
          setFuncoes(availableFunctions);
          setEtapas(availableStages);
          setEmpresas(availableCompanies);
          setEtapasCarregadas(true);
        }
      } catch (cause) {
        if (active) setErro(getErrorMessage(cause));
      } finally {
        if (active) setCarregandoDados(false);
      }
    })();
    return () => { active = false; };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErro(null);
    setSalvando(true);
    try {
      await onSave({
        nome: nome.trim(),
        email: email.trim().toLowerCase(),
        telefone: telefone.trim() || null,
        senha,
        ativo: situacao === 'ativo',
        funcao,
        master,
        acesso_admin: acessoAdmin,
        decide_pedidos: decidePedidos,
        coord: master || coord === true,
        etapas_completo: etapasCompleto,
        etapas_consulta: etapasConsulta,
        empresas: empresasSelecionadas,
      });
      setSalvo(true);
    } catch (cause) {
      setErro(getErrorMessage(cause));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-usuario-titulo"
        className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden border border-slate-100"
      >
        {salvo ? (
          <div className="px-8 py-12 text-center">
            <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" aria-hidden="true" />
            <h2 id="modal-usuario-titulo" className="text-2xl font-bold text-slate-900">Tudo confirmado</h2>
            <p className="mt-2 text-sm text-slate-600">O usuário foi cadastrado com sucesso.</p>
            <button type="button" onClick={onClose} className="mt-7 px-6 py-2.5 bg-[#0052cc] text-white text-sm font-bold rounded-xl">
              Fechar
            </button>
          </div>
        ) : (
          <>
            <header className="flex items-center justify-between px-7 pt-6 pb-4 border-b border-slate-100">
              <div>
                <h2 id="modal-usuario-titulo" className="text-xl font-bold text-slate-900">Cadastrar usuário</h2>
                <p className="text-sm text-slate-500 mt-1">Informe os dados, função e permissões de acesso.</p>
              </div>
              <button type="button" onClick={onClose} disabled={salvando} aria-label="Fechar" className="p-2 text-slate-400 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </header>

            <form onSubmit={handleSubmit} className="px-7 py-5 space-y-5 max-h-[calc(90vh-90px)] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block text-sm font-semibold text-slate-700">
                  Nome <span className="text-rose-600">*</span>
                  <input value={nome} onChange={(event) => setNome(event.target.value)} required disabled={salvando} autoComplete="name" className="mt-1.5 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-normal" />
                </label>
                <label className="block text-sm font-semibold text-slate-700">
                  E-mail <span className="text-rose-600">*</span>
                  <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={salvando} autoComplete="email" className="mt-1.5 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-normal" />
                </label>
                <label className="block text-sm font-semibold text-slate-700">
                  Telefone <span className="text-slate-400 font-normal">(opcional)</span>
                  <input type="tel" value={telefone} onChange={(event) => setTelefone(event.target.value)} disabled={salvando} autoComplete="tel" className="mt-1.5 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-normal" />
                </label>
                <label className="block text-sm font-semibold text-slate-700">
                  Senha <span className="text-rose-600">*</span>
                  <input type="password" value={senha} onChange={(event) => setSenha(event.target.value)} required disabled={salvando} autoComplete="new-password" className="mt-1.5 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-normal" />
                </label>
                <label className="block text-sm font-semibold text-slate-700 md:col-span-2">
                  Situação <span className="text-rose-600">*</span>
                  <select value={situacao} onChange={(event) => setSituacao(event.target.value)} required disabled={salvando} className="mt-1.5 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-normal">
                    <option value="" disabled>Selecione a situação</option>
                    <option value="ativo">Ativo</option>
                    <option value="inativo">Inativo</option>
                  </select>
                </label>
              </div>

              {carregandoDados ? (
                <p className="text-sm text-slate-500">Carregando opções do usuário...</p>
              ) : (
                <AcessoUsuarioFields
                  funcoes={funcoes}
                  etapas={etapas}
                  empresas={empresas}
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
              )}

              {erro && <p role="alert" className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">{erro}</p>}
              <footer className="flex justify-end gap-3 pt-1">
                <button type="button" onClick={onClose} disabled={salvando} className="px-5 py-2.5 text-sm font-semibold text-slate-600 rounded-xl">Cancelar</button>
                <button type="submit" disabled={salvando || carregandoDados || !etapasCarregadas} className="flex items-center justify-center gap-2 min-w-40 px-5 py-2.5 bg-[#0052cc] text-white text-sm font-bold rounded-xl disabled:opacity-60">
                  {salvando && <LoaderCircle className="w-4 h-4 animate-spin" />}
                  {salvando ? 'Salvando...' : 'Confirmar e salvar'}
                </button>
              </footer>
            </form>
          </>
        )}
      </section>
    </div>
  );
};