import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { CampoMedicao } from '@/types/coordenador.types';
import { getErrorMessage } from '@/utils/obra/obra';
import { carregarCamposMedicao } from '../CoordenadorRpc';
import { ModalCampo } from './Modal/ModalCampo';
import { CamposTable } from './Table/CamposTable';
import { CamposToolbar } from './Table/CamposToolbar';

interface CamposTabProps {
  onNotify?: (message: string) => void;
}

export function CamposTab({ onNotify }: CamposTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [mostrarInativos, setMostrarInativos] = useState(true);
  const [campoEmEdicao, setCampoEmEdicao] = useState<CampoMedicao | null>(null);
  const [criandoNovo, setCriandoNovo] = useState(false);

  const camposQuery = useQuery({
    queryKey: ['coordenador', 'campos', true],
    queryFn: () => carregarCamposMedicao(true),
  });

  const todosCampos = camposQuery.data ?? [];
  const termo = searchTerm.trim().toLowerCase();
  const camposFiltrados = todosCampos.filter((campo) => {
    if (!mostrarInativos && !campo.ativo) return false;
    if (!termo) return true;
    return (
      campo.rotulo.toLowerCase().includes(termo) ||
      campo.codigo.toLowerCase().includes(termo)
    );
  });
  const erroExibido = camposQuery.error ? getErrorMessage(camposQuery.error) : null;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden relative z-10">
        <CamposToolbar
          termo={searchTerm}
          mostrarInativos={mostrarInativos}
          onTermoChange={setSearchTerm}
          onMostrarInativosChange={setMostrarInativos}
          onNovo={() => {
            setCampoEmEdicao(null);
            setCriandoNovo(true);
          }}
        />

        {erroExibido && (
          <p
            role="alert"
            className="mx-6 mt-4 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3"
          >
            {erroExibido}
          </p>
        )}

        <CamposTable
          campos={camposFiltrados}
          todosCampos={todosCampos}
          loading={camposQuery.isLoading}
          onEditar={(campo) => {
            setCriandoNovo(false);
            setCampoEmEdicao(campo);
          }}
        />
      </div>

      {criandoNovo && (
        <ModalCampo
          campo={null}
          todosCampos={todosCampos}
          onClose={() => setCriandoNovo(false)}
          onNotify={onNotify}
        />
      )}

      {campoEmEdicao && (
        <ModalCampo
          key={campoEmEdicao.codigo}
          campo={campoEmEdicao}
          todosCampos={todosCampos}
          onClose={() => setCampoEmEdicao(null)}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}