export type ProjectStatus = "finalizata" | "dezvoltare";

export interface DeveloperProject {
  id: string;
  name: string;
  address: string;
  district: string;
  scope: string;
  certificateNo: string;
  issuedAt: string;
  apartments: number;
  lat: number;
  lng: number;
  status: ProjectStatus;
  statusDetail: string;
  shape: number;
}

export const DEMO_DEVELOPER_CUI = "45258981";

export const developerPortfolio = {
  developerName: "Art Arhitecton S.R.L.",
  baseDataset: "SRLCheckMap",
  city: "Cluj-Napoca / Floresti",
  projects: [
    {
      id: "avram-12",
      name: "Avram Iancu 12",
      address: "Str. Avram Iancu nr. 12, Floresti",
      district: "Avram Iancu",
      scope: "Bloc P+4E cu 24 apartamente",
      certificateNo: "AC-47/2015",
      issuedAt: "14.03.2015",
      apartments: 24,
      lat: 46.7453,
      lng: 23.4862,
      status: "finalizata",
      statusDetail: "Finalizata, locuita",
      shape: 0,
    },
    {
      id: "avram-18",
      name: "Avram Iancu 18",
      address: "Str. Avram Iancu nr. 18, Floresti",
      district: "Avram Iancu",
      scope: "Imobil rezidential P+3E cu 16 apartamente",
      certificateNo: "AC-112/2016",
      issuedAt: "22.06.2016",
      apartments: 16,
      lat: 46.7458,
      lng: 23.4878,
      status: "finalizata",
      statusDetail: "Finalizata, CF emis",
      shape: 1,
    },
    {
      id: "florilor-3",
      name: "Florilor 3",
      address: "Str. Florilor nr. 3, Floresti",
      district: "Florilor",
      scope: "Ansamblu rezidential P+5E, 48 apartamente",
      certificateNo: "AC-88/2016",
      issuedAt: "10.05.2016",
      apartments: 48,
      lat: 46.7492,
      lng: 23.4825,
      status: "finalizata",
      statusDetail: "Finalizata",
      shape: 2,
    },
    {
      id: "trandafirilor-5",
      name: "Trandafirilor 5",
      address: "Str. Trandafirilor nr. 5, Floresti",
      district: "Trandafirilor",
      scope: "Bloc P+6E cu 36 apartamente, parcare subterana",
      certificateNo: "AC-201/2017",
      issuedAt: "08.09.2017",
      apartments: 36,
      lat: 46.744,
      lng: 23.479,
      status: "finalizata",
      statusDetail: "Finalizata",
      shape: 3,
    },
    {
      id: "campului-2",
      name: "Campului 2",
      address: "Str. Campului nr. 2, Floresti",
      district: "Campului",
      scope: "Bloc P+8E cu 52 apartamente, 2 niveluri parcare",
      certificateNo: "AC-34/2019",
      issuedAt: "28.01.2019",
      apartments: 52,
      lat: 46.7475,
      lng: 23.4735,
      status: "finalizata",
      statusDetail: "Finalizata, receptie facuta",
      shape: 4,
    },
    {
      id: "campului-8",
      name: "Campului 8",
      address: "Str. Campului nr. 8, Floresti",
      district: "Campului",
      scope: "Imobil rezidential P+6E cu 40 apartamente",
      certificateNo: "AC-143/2019",
      issuedAt: "03.06.2019",
      apartments: 40,
      lat: 46.747,
      lng: 23.4718,
      status: "finalizata",
      statusDetail: "Finalizata",
      shape: 5,
    },
    {
      id: "avram-33",
      name: "Avram Iancu 33",
      address: "Str. Avram Iancu nr. 33, Floresti",
      district: "Avram Iancu",
      scope: "Ansamblu S+P+9E, 60 apartamente, spatii comerciale",
      certificateNo: "AC-267/2020",
      issuedAt: "10.11.2020",
      apartments: 60,
      lat: 46.7468,
      lng: 23.4912,
      status: "finalizata",
      statusDetail: "Finalizata, spatii vandute",
      shape: 0,
    },
    {
      id: "campului-15",
      name: "Campului 15",
      address: "Str. Campului nr. 15, Floresti",
      district: "Campului",
      scope: "Bloc P+10E cu 72 apartamente, 3 niveluri subterane",
      certificateNo: "AC-89/2021",
      issuedAt: "14.04.2021",
      apartments: 72,
      lat: 46.7465,
      lng: 23.47,
      status: "finalizata",
      statusDetail: "Finalizata, intabulare completa",
      shape: 1,
    },
    {
      id: "florilor-21",
      name: "Florilor 21",
      address: "Str. Florilor nr. 21, Floresti",
      district: "Florilor",
      scope: "Imobil mixt S+P+8E, 56 apartamente si birouri",
      certificateNo: "AC-156/2021",
      issuedAt: "29.06.2021",
      apartments: 56,
      lat: 46.7508,
      lng: 23.485,
      status: "finalizata",
      statusDetail: "Finalizata",
      shape: 2,
    },
    {
      id: "avram-41",
      name: "Avram Iancu 41",
      address: "Str. Avram Iancu nr. 41, Floresti",
      district: "Avram Iancu",
      scope: "Ansamblu 2S+P+11E, 96 apartamente, spatii verzi",
      certificateNo: "AC-312/2022",
      issuedAt: "05.09.2022",
      apartments: 96,
      lat: 46.7473,
      lng: 23.493,
      status: "dezvoltare",
      statusDetail: "In dezvoltare, structura ridicata",
      shape: 3,
    },
    {
      id: "trandafirilor-27",
      name: "Trandafirilor 27",
      address: "Str. Trandafirilor nr. 27, Floresti",
      district: "Trandafirilor",
      scope: "Complex rezidential 2S+P+12E, 160 apartamente",
      certificateNo: "AC-44/2023",
      issuedAt: "20.02.2023",
      apartments: 160,
      lat: 46.7425,
      lng: 23.4745,
      status: "dezvoltare",
      statusDetail: "In dezvoltare, santier activ",
      shape: 4,
    },
    {
      id: "florilor-28",
      name: "Florilor 28",
      address: "Str. Florilor nr. 28, Floresti",
      district: "Florilor",
      scope: "Imobil 2S+P+10E cu 88 apartamente",
      certificateNo: "AC-198/2023",
      issuedAt: "11.08.2023",
      apartments: 88,
      lat: 46.7513,
      lng: 23.486,
      status: "dezvoltare",
      statusDetail: "In dezvoltare, finisaje",
      shape: 5,
    },
    {
      id: "campului-31",
      name: "Campului 31",
      address: "Str. Campului nr. 31, Floresti",
      district: "Campului",
      scope: "Ansamblu 3S+P+14E, 220 apartamente, parcare 3 niveluri",
      certificateNo: "AC-127/2024",
      issuedAt: "18.05.2024",
      apartments: 220,
      lat: 46.7455,
      lng: 23.4668,
      status: "dezvoltare",
      statusDetail: "In dezvoltare, autorizatie recenta",
      shape: 0,
    },
  ] satisfies DeveloperProject[],
};

export function getDeveloperPortfolioForCompany(cui?: string | null, name?: string | null) {
  const displayName = name?.trim() || developerPortfolio.developerName;

  return {
    ...developerPortfolio,
    analysedCui: cui ?? DEMO_DEVELOPER_CUI,
    developerName: displayName,
  };
}

export function getDominantProjectCity(projects: DeveloperProject[]) {
  const counts = new Map<string, number>();

  for (const project of projects) {
    const city = project.address.split(",").at(-1)?.trim() || "Necunoscut";
    counts.set(city, (counts.get(city) ?? 0) + 1);
  }

  const [city = "Necunoscut", count = 0] =
    Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0] ?? [];

  return { city, count };
}

export function getDeveloperProjectStats(projects: DeveloperProject[]) {
  const finalized = projects.filter((p) => p.status === "finalizata").length;
  const inDevelopment = projects.filter((p) => p.status === "dezvoltare").length;
  const apartments = projects.reduce((sum, p) => sum + p.apartments, 0);
  const successRate = projects.length ? Math.round((finalized / projects.length) * 100) : 0;

  return {
    finalized,
    inDevelopment,
    apartments,
    total: projects.length,
    successRate,
  };
}
