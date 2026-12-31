import { useQueries } from '@tanstack/react-query';
import { criarUrlAssinadaFoto } from '@/services/medicaoRpc';
import type { FotoRelatorio } from '@/types/medicao.types';

interface FotoComUnidade {
  foto: FotoRelatorio;
  codigoUnidade: string;
}

interface GaleriaFotosProps {
  fotos: FotoComUnidade[];
}

export function GaleriaFotos({ fotos }: GaleriaFotosProps) {
  const urls = useQueries({
    queries: fotos.map(({ foto }) => ({
      queryKey: ['medicao', 'foto-assinada', foto.caminho],
      queryFn: () => criarUrlAssinadaFoto(foto.caminho),
      staleTime: 55 * 60 * 1000,
      retry: 1,
    })),
  });

  if (!fotos.length) {
    return (
      <div className="mt-2 text-xs text-slate-400">
        0 foto(s) anexada(s)
      </div>
    );
  }

  return (
    <div className="mt-3">
      <div className="mb-2 text-xs font-bold text-slate-700">
        Fotos anexadas · {fotos.length}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {fotos.map(({ foto, codigoUnidade }, index) => {
          const urlQuery = urls[index];
          return (
            <div
              key={foto.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
            >
              <div className="px-2 py-1 text-[10px] font-semibold text-slate-500">
                Unidade {codigoUnidade}
              </div>
              {urlQuery.isPending ? (
                <div className="flex h-28 items-center justify-center text-xs text-slate-400">
                  Carregando foto...
                </div>
              ) : urlQuery.isError ? (
                <div className="flex h-28 items-center justify-center px-2 text-center text-xs text-rose-600">
                  Não foi possível carregar a foto.
                </div>
              ) : urlQuery.data ? (
                <a
                  href={urlQuery.data}
                  target="_blank"
                  rel="noreferrer"
                  title={`Abrir foto da unidade ${codigoUnidade}`}
                  className="block"
                >
                  <img
                    src={urlQuery.data}
                    alt={`Foto da unidade ${codigoUnidade}`}
                    className="h-28 w-full object-cover hover:opacity-90"
                  />
                </a>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
