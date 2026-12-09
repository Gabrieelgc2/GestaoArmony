import { useEffect, useState } from 'react';
import type {
  DadosUsuarioAdmin,
  EditarUsuarioInput,
  EmpresaDisponivel,
  EtapaDisponivel,
  ResultadoEditarUsuario,
  Usuario_Disponivel,
  funcoes_disponiveis,
} from '../../../../types/admin.types';
import { getErrorMessage } from '@/utils/obra/obra';
import {
  carregarDadosUsuario,
  carregarEmpresasDisponiveis,
  carregarEtapasDisponiveis,
  carregarFuncoesDisponiveis,
} from '../../useDados';
import { FormEditarUsuario } from './FormEditarUsuario';

interface ModalEditarUsuarioProps {
  isOpen: boolean;
  usuario: Usuario_Disponivel;
  onClose: () => void;
  onSave: (input: EditarUsuarioInput) => Promise<ResultadoEditarUsuario>;
}

export const ModalEditarUsuario = (props: ModalEditarUsuarioProps) => {
  if (!props.isOpen) return null;
  return <ModalAberto key={props.usuario.id} {...props} />;
};

function ModalAberto({ usuario, onClose, onSave }: ModalEditarUsuarioProps) {
  const [dados, setDados] = useState<DadosUsuarioAdmin | null>(null);
  const [etapas, setEtapas] = useState<EtapaDisponivel[]>([]);
  const [empresas, setEmpresas] = useState<EmpresaDisponivel[]>([]);
  const [funcoes, setFuncoes] = useState<funcoes_disponiveis[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const availableFunctions = await carregarFuncoesDisponiveis();
        const availableStages = await carregarEtapasDisponiveis();
        const availableCompanies = await carregarEmpresasDisponiveis();
        const userData = await carregarDadosUsuario(usuario.id);
        if (!active) return;
        setDados(userData);
        setEtapas(availableStages);
        setEmpresas(availableCompanies);
        setFuncoes(availableFunctions);
      } catch (cause) {
        if (active) setErroCarregamento(getErrorMessage(cause));
      } finally {
        if (active) setCarregando(false);
      }
    })();
    return () => { active = false; };
  }, [usuario.id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-editar-usuario-titulo"
        className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden border border-slate-100"
      >
        {carregando ? (
          <div className="p-8 text-center text-sm text-slate-500">Carregando dados do usuário...</div>
        ) : erroCarregamento || !dados ? (
          <div className="p-7 space-y-4">
            <h2 id="modal-editar-usuario-titulo" className="text-xl font-bold text-slate-900">Editar usuário</h2>
            <p role="alert" className="text-sm text-rose-700">{erroCarregamento || 'Não foi possível carregar o usuário.'}</p>
            <button type="button" onClick={onClose} className="px-5 py-2.5 text-sm font-semibold text-slate-600 rounded-xl">Fechar</button>
          </div>
        ) : (
          <FormEditarUsuario
            dados={dados}
            etapas={etapas}
            empresas={empresas}
            funcoes={funcoes}
            onClose={onClose}
            onSave={onSave}
          />
        )}
      </section>
    </div>
  );
}