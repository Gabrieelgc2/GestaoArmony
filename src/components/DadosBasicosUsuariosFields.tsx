export interface DadosBasicosUsuario {
  nome: string;
  email: string;
  telefone: string;
  situacao: '' | 'ativo' | 'inativo';
  senha?: string;
}

interface DadosBasicosUsuarioFieldsProps {
  dados: DadosBasicosUsuario;
  onChange: (atualizacao: Partial<DadosBasicosUsuario>) => void;
  disabled?: boolean;
  isCadastro?: boolean;
}

export function DadosBasicosUsuarioFields({
  dados,
  onChange,
  disabled = false,
  isCadastro = false,
}: DadosBasicosUsuarioFieldsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <label className="block text-sm font-semibold text-slate-700">
        Nome {isCadastro && <span className="text-rose-600">*</span>}
        <input
          value={dados.nome}
          onChange={(e) => onChange({ nome: e.target.value })}
          required
          disabled={disabled}
          autoComplete="off"
          className="mt-1.5 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-normal"
        />
      </label>

      <label className="block text-sm font-semibold text-slate-700">
        E-mail {isCadastro && <span className="text-rose-600">*</span>}
        <input
          type="email"
          value={dados.email}
          onChange={(e) => onChange({ email: e.target.value })}
          required
          disabled={disabled}
          autoComplete="off"
          className="mt-1.5 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-normal"
        />
      </label>

      <label className="block text-sm font-semibold text-slate-700">
        Telefone {isCadastro && <span className="text-slate-400 font-normal">(opcional)</span>}
        <input
          type="tel"
          value={dados.telefone}
          onChange={(e) => onChange({ telefone: e.target.value })}
          disabled={disabled}
          autoComplete="off"
          className="mt-1.5 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-normal"
        />
      </label>

      {isCadastro && (
        <label className="block text-sm font-semibold text-slate-700">
          Senha <span className="text-rose-600">*</span>
          <input
            type="password"
            value={dados.senha ?? ''}
            onChange={(e) => onChange({ senha: e.target.value })}
            required
            disabled={disabled}
            autoComplete="new-password"
            className="mt-1.5 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-normal"
          />
        </label>
      )}

      <label
        className={`block text-sm font-semibold text-slate-700 ${isCadastro ? 'md:col-span-2' : ''}`}
      >
        Situação {isCadastro && <span className="text-rose-600">*</span>}
        <select
          value={dados.situacao}
          onChange={(e) =>
            onChange({ situacao: e.target.value === 'ativo' ? 'ativo' : 'inativo' })
          }
          required
          disabled={disabled}
          className="mt-1.5 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-normal"
        >
          {isCadastro && (
            <option value="" disabled>
              Selecione a situação
            </option>
          )}
          <option value="ativo">Ativo</option>
          <option value="inativo">Inativo</option>
        </select>
      </label>
    </div>
  );
}
