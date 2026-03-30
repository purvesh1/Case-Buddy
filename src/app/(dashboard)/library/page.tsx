import { getCases, getCaseFilterOptions } from "@/db/queries/cases";
import { LibraryClient } from "./library-client";
import type { CaseType, CaseDifficulty, Company } from "@/types";

interface Props {
  searchParams: Promise<{
    search?: string;
    companies?: string;
    types?: string;
    difficulties?: string;
    page?: string;
  }>;
}

export default async function LibraryPage({ searchParams }: Props) {
  const params = await searchParams;

  const companies = params.companies
    ? (params.companies.split(",") as Company[])
    : [];
  const types = params.types
    ? (params.types.split(",") as CaseType[])
    : [];
  const difficulties = params.difficulties
    ? (params.difficulties.split(",") as CaseDifficulty[])
    : [];

  const [{ cases, total }, filterOptions] = await Promise.all([
    getCases({
      search: params.search,
      companies: companies.length > 0 ? companies : undefined,
      types: types.length > 0 ? types : undefined,
      difficulties: difficulties.length > 0 ? difficulties : undefined,
      page: params.page ? parseInt(params.page) : 1,
      pageSize: 9,
    }),
    getCaseFilterOptions(),
  ]);

  return (
    <LibraryClient
      cases={cases}
      total={total}
      initialSearch={params.search ?? ""}
      initialCompanies={companies}
      initialTypes={types}
      initialDifficulties={difficulties}
      initialPage={params.page ? parseInt(params.page) : 1}
      pageSize={9}
      filterOptions={filterOptions}
    />
  );
}
