import { supabase } from "@/supabaseClient";
import { createClient } from "@supabase/supabase-js";
import type {
    DadosUsuarioAdmin,
    Empresa_Usuario,
    EmpresaDisponivel,
    EditarUsuarioInput,
    EtapaDisponivel,
    funcoes_disponiveis,
    NovoUsuarioInput,
    ResultadoEditarUsuario,
    ResultadoSalvarUsuario,
    UsuarioAssociado,
    Usuario_Disponivel,
    UsuarioElegivel,
} from "@/types/admin.types";

const empresasUsuariosSelect = `
codigo_hetmo,
nome,
cnpj,
cidade,
ativa,
usuario_empresa (
usuario_id,
empresa_codigo_hetmo,
criado_em
)
`;

export async function carregarDadosMaster(): Promise<{
    empresas: Empresa_Usuario[];
}> {
    const empresasResult = await supabase
        .from("empresas")
        .select(empresasUsuariosSelect)
        .order("nome");
    if (empresasResult.error) throw empresasResult.error;

    return {
        empresas: (empresasResult.data ?? []) as unknown as Empresa_Usuario[],
    };
}

export async function carregarFuncoesDisponiveis(): Promise<funcoes_disponiveis[]> {
    const { data, error } = await supabase.rpc("funcoes_disponiveis");
    if (error) throw error;
    return (data ?? []) as funcoes_disponiveis[];
}

export async function carregarEtapasDisponiveis(): Promise<EtapaDisponivel[]> {
    const { data, error } = await supabase.rpc("etapas_disponiveis");
    if (error) throw error;
    return (data ?? []) as EtapaDisponivel[];
}

export async function carregarEmpresasDisponiveis(): Promise<EmpresaDisponivel[]> {
    const { data, error } = await supabase.rpc("listar_empresas", {
        p_busca: null,
        p_ativa: true,
    });
    if (error) throw error;
    return (data ?? []) as EmpresaDisponivel[];
}

export async function carregarUsuarios(filtros: {
    busca?: string | null;
    funcao?: string | null;
    empresa?: number | null;
    ativo?: boolean | null;
} = {}): Promise<Usuario_Disponivel[]> {
    const { data, error } = await supabase.rpc("listar_usuarios", {
        p_busca: filtros.busca?.trim() || null,
        p_funcao: filtros.funcao || null,
        p_empresa: filtros.empresa ?? null,
        p_ativo: filtros.ativo ?? null,
    });
    if (error) throw error;

    return ((data ?? []) as Omit<Usuario_Disponivel, "sigla" | "situacao">[]).map((usuario) => ({
        ...usuario,
        sigla: usuario.nome
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((parte) => parte[0] ?? "")
            .join("")
            .toUpperCase(),
        situacao: usuario.ativo ? "Ativo" : "Inativo",
    }));
}

export async function carregarDadosUsuario(usuarioId: string): Promise<DadosUsuarioAdmin> {
    const { data, error } = await supabase.rpc("dados_do_usuario", {
        p_id: usuarioId,
    });
    if (error) throw error;
    const usuario = Array.isArray(data) ? data[0] : data;
    if (!usuario) throw new Error("O RPC dados_do_usuario não retornou o usuário.");
    return usuario as DadosUsuarioAdmin;
}

export async function carregarUsuariosDisponiveis(codigoHetmo: number, busca?: string): Promise<UsuarioElegivel[]> {
    const { data, error } = await supabase.rpc("usuarios_disponiveis_para_empresa", {
        p_empresa: codigoHetmo,
        p_busca: busca ?? null,
    });
    if (error) throw error;
    return (data ?? []) as UsuarioElegivel[];
}

export async function carregarUsuariosDaEmpresa(codigoHetmo: number): Promise<UsuarioAssociado[]> {
    const { data, error } = await supabase.rpc("usuarios_da_empresa", {
        p_empresa: codigoHetmo,
    });
    if (error) throw error;
    return (data ?? []) as UsuarioAssociado[];
}

export async function associarUsuarioEmpresa(usuarioId: string, codigoHetmo: number) {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError) throw authError;
    const { data, error } = await supabase.rpc("associar_usuario_empresa", {
        p_usuario: usuarioId,
        p_empresa: codigoHetmo,
        p_por: user?.id ?? null,
    });
    if (error) throw error;
    return data as "associado" | "ja_associado";
}

export async function salvarNovoUsuario(input: NovoUsuarioInput): Promise<ResultadoSalvarUsuario> {
    const { data: { user: usuarioCriador }, error: erroAuthAtual } = await supabase.auth.getUser();
    if (erroAuthAtual) throw erroAuthAtual;
    if (!usuarioCriador) throw new Error("Sua sessão expirou. Entre novamente para cadastrar um usuário.");

    const clienteAuthIsolado = createClient(
        import.meta.env.VITE_SUPABASE_URL,
        import.meta.env.VITE_SUPABASE_ANON_KEY,
        {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
                detectSessionInUrl: false,
            },
        },
    );
    const email = input.email.trim().toLowerCase();
    const { data: dadosAuth, error: erroCriacaoAuth } = await clienteAuthIsolado.auth.signUp({
        email,
        password: input.senha,
    });
    if (erroCriacaoAuth) {
        if (erroCriacaoAuth.code === "user_already_exists" || erroCriacaoAuth.code === "email_exists") {
            throw new Error("Já existe uma conta com este e-mail.");
        }
        throw erroCriacaoAuth;
    }

    const usuarioAuth = dadosAuth.user;
    if (!usuarioAuth) throw new Error("O Supabase Auth não retornou o usuário criado.");
    if (usuarioAuth.identities?.length === 0) throw new Error("Já existe uma conta com este e-mail.");

    const { data, error } = await supabase.rpc("criar_usuario", {
        p_id: usuarioAuth.id,
        p_nome: input.nome.trim(),
        p_email: email,
        p_telefone: input.telefone?.trim() || null,
        p_ativo: input.ativo,
        p_funcao: input.funcao,
        p_master: input.master,
        p_admin: input.acesso_admin,
        p_decide: input.decide_pedidos,
        p_coord: input.coord,
        p_etapas_completo: input.etapas_completo,
        p_etapas_consulta: input.etapas_consulta,
        p_empresas: input.master ? [] : input.empresas,
        p_por: usuarioCriador.id,
    });
    if (error) {
        throw error;
    }
    if (data !== "criado" && data !== "atualizado") {
        throw new Error(`O RPC criar_usuario retornou um resultado inesperado: ${String(data)}.`);
    }
    return data;
}

export async function editarUsuario(input: EditarUsuarioInput): Promise<ResultadoEditarUsuario> {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError) throw authError;
    if (!user) throw new Error("Sua sessão expirou. Entre novamente para editar o usuário.");

    const { data, error } = await supabase.rpc("editar_usuario", {
        p_id: input.id,
        p_nome: input.nome.trim(),
        p_email: input.email.trim().toLowerCase(),
        p_telefone: input.telefone?.trim() ?? null,
        p_ativo: input.ativo,
        p_funcao: input.funcao,
        p_master: input.master,
        p_admin: input.acesso_admin,
        p_decide: input.decide_pedidos,
        p_coord: input.coord,
        p_etapas_completo: input.etapas_completo,
        p_etapas_consulta: input.etapas_consulta,
        p_empresas: input.empresas,
        p_por: user.id,
    });
    if (error) {
        if (error.code === "23505") {
            throw new Error("Já existe outro usuário com este e-mail.");
        }
        throw error;
    }
    if (data !== "atualizado") {
        throw new Error(`O RPC editar_usuario retornou um resultado inesperado: ${String(data)}.`);
    }
    return data;
}

export async function removerUsuarioEmpresa(usuarioId: string, codigoHetmo: number, forcar = false) {
    const { data, error } = await supabase.rpc("remover_usuario_empresa", {
        p_usuario: usuarioId,
        p_empresa: codigoHetmo,
        p_forcar: forcar,
    });
    if (error) throw error;
    return data as "removido" | "nao_associado" | "ultima_empresa" | "tem_visitas_agendadas";
}

export async function atualizarEmpresa(empresa: Empresa_Usuario): Promise<void> {
    const { error } = await supabase
        .from("empresas")
        .update({
            nome: empresa.nome,
            cnpj: empresa.cnpj,
            cidade: empresa.cidade,
            ativa: empresa.ativa,
        })
        .eq("codigo_hetmo", empresa.codigo_hetmo);
    if (error) throw error;
}