import { User } from 'lucide-react';

interface PessoaTagProps {
  name?: string[] | string | null;
}

export function PessoaTag({ name }: PessoaTagProps) {
  const participantes = Array.isArray(name)
    ? name
    : typeof name === 'string'
      ? name.split(',').map((item) => item.trim()).filter(Boolean)
      : [];

  if (!participantes.length) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
        <User className="h-3.5 w-3.5 text-slate-400" />
        Participantes não informados
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {participantes.map((pessoa, index) => (
        <span
          key={`${pessoa}-${index}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
        >
          <User className="h-3.5 w-3.5 text-slate-500" />
          {pessoa}
        </span>
      ))}
    </div>
  );
}
