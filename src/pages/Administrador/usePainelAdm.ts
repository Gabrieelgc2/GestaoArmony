import { useCallback, useState, useEffect, useRef } from "react";
import {
    carregarDadosMaster,
    carregarEmpresasDisponiveis,
    carregarFuncoesDisponiveis,
    carregarUsuarios,
} from "./useDados";
import { getErrorMessage } from "@/utils/obra/obra";
import type {
    Empresa_Usuario,
    EmpresaDisponivel,
    Usuario_Disponivel,
    funcoes_disponiveis,
} from "@/types/admin.types";

type FiltrosUsuario = {
    busca?: string | null;
    funcao?: string | null;
    empresa?: number | null;
    ativo?: boolean | null;
};

async function buscarDadosAdministrativos(filtros: FiltrosUsuario) {
    const funcoes = await carregarFuncoesDisponiveis();
    const empresasDisponiveis = await carregarEmpresasDisponiveis();
    const usuarios = await carregarUsuarios(filtros);
    const dadosEmpresas = await carregarDadosMaster();
    return { funcoes, empresasDisponiveis, usuarios, empresas: dadosEmpresas.empresas
        
     };
}

export function usePainelAdm() {
    const [empresas, setEmpresas] = useState<Empresa_Usuario[]>([]);
    const [empresasDisponiveis, setEmpresasDisponiveis] = useState<EmpresaDisponivel[]>([]);
    const [funcoes, setFuncoes] = useState<funcoes_disponiveis[]>([]);
    const [usuarios, setUsuarios] = useState<Usuario_Disponivel[]>([]);
    const [loading, setLoading] = useState(true);
    const [usersLoading, setUsersLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const userRequestId = useRef(0);
    const userFilters = useRef<FiltrosUsuario>({});

    const aplicarDados = useCallback((dados: Awaited<ReturnType<typeof buscarDadosAdministrativos>>) => {
        setEmpresas(dados.empresas);
        setFuncoes(dados.funcoes);
        setEmpresasDisponiveis(dados.empresasDisponiveis);
        setUsuarios(dados.usuarios);
    }, []);

    const carregarDados = useCallback(async () => {
        const requestId = ++userRequestId.current;
        setUsersLoading(true);
        setError(null);
        try {
            const dados = await buscarDadosAdministrativos(userFilters.current);
            if (requestId !== userRequestId.current) return;
            aplicarDados(dados);
        } catch (cause) {
            if (requestId === userRequestId.current) {
                setError(getErrorMessage(cause));
            }
        } finally {
            if (requestId === userRequestId.current) {
                setLoading(false);
                setUsersLoading(false);
            }
        }
    }, [aplicarDados]);

    const carregarUsuariosFiltrados = useCallback(async (filtros: FiltrosUsuario) => {
        userFilters.current = filtros;
        const requestId = ++userRequestId.current;
        setUsersLoading(true);
        setError(null);
        try {
            const result = await carregarUsuarios(filtros);
            if (requestId === userRequestId.current) setUsuarios(result);
        } catch (cause) {
            if (requestId === userRequestId.current) {
                setError(getErrorMessage(cause));
            }
        } finally {
            if (requestId === userRequestId.current) setUsersLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        const requestId = ++userRequestId.current;
        buscarDadosAdministrativos(userFilters.current)
            .then((dados) => {
                if (active && requestId === userRequestId.current) aplicarDados(dados);
            })
            .catch((cause: unknown) => {
                if (active && requestId === userRequestId.current) setError(getErrorMessage(cause));
            })
            .finally(() => {
                if (active && requestId === userRequestId.current) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [aplicarDados]);

    return {
        empresas,
        empresasDisponiveis,
        funcoes,
        usuarios,
        loading,
        usersLoading,
        error,
        carregarDados,
        carregarUsuariosFiltrados,
    };
}