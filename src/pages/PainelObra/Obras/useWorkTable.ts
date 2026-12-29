import { useMemo, useState } from "react";
import type { StageCounter } from "@/types/obra";

export const WORK_TABLE_LIMIT = 50;

export function useWorkTable() {
  const [selectedStages, setSelectedStages] = useState<string[]>([]);
  const [company, setCompany] = useState("");
  const [customer, setCustomer] = useState("");
  const [number, setNumber] = useState("");
  const [offset, setOffset] = useState(0);

  const empresaId = company ? Number(company) : null;

  const worksFilters = useMemo(
    () => ({
      etapas: selectedStages,
      empresa: empresaId,
      cliente: customer,
      numero: number,
      limite: WORK_TABLE_LIMIT,
      deslocamento: offset,
    }),
    [selectedStages, empresaId, customer, number, offset],
  );

  const counterFilters = useMemo(
    () => ({
      empresa: empresaId,
      cliente: customer,
      numero: number,
    }),
    [empresaId, customer, number],
  );

  function toggleStage(code: string) {
    setOffset(0);
    setSelectedStages((current) =>
      current.includes(code)
        ? current.filter((value) => value !== code)
        : [...current, code],
    );
  }

  function clearStages() {
    setSelectedStages([]);
    setOffset(0);
  }

  function handleCompanyChange(value: string) {
    setCompany(value);
    setOffset(0);
  }

  function handleCustomerChange(value: string) {
    setCustomer(value);
    setOffset(0);
  }

  function handleNumberChange(value: string) {
    setNumber(value);
    setOffset(0);
  }

  function clearFilters() {
    setSelectedStages([]);
    setCompany("");
    setCustomer("");
    setNumber("");
    setOffset(0);
  }

  function previousPage() {
    setOffset((value) => Math.max(0, value - WORK_TABLE_LIMIT));
  }

  function nextPage() {
    setOffset((value) => value + WORK_TABLE_LIMIT);
  }

  function getStageCounts(counters: StageCounter[]) {
    const allCount =
      counters.find((counter) => counter.etapa_codigo === null)?.n_obras ?? 0;

    const stageCounts = new Map(
      counters
        .filter((counter) => counter.etapa_codigo !== null)
        .map((counter) => [counter.etapa_codigo, counter.n_obras]),
    );

    return { allCount, stageCounts };
  }

  return {
    selectedStages,
    company,
    customer,
    number,
    offset,
    limit: WORK_TABLE_LIMIT,
    worksFilters,
    counterFilters,
    toggleStage,
    clearStages,
    handleCompanyChange,
    handleCustomerChange,
    handleNumberChange,
    clearFilters,
    previousPage,
    nextPage,
    getStageCounts,
  };
}
