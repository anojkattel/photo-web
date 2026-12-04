import { ImagePlus, BriefcaseBusiness, ListChecks, Workflow, Package, Eye } from "lucide-react";
import type { PaginationFilterConfig } from "../utility/ServerPagination";

export interface ServiceSection {
  eyebrow: string;
  title: string;
  description: string;
}

export interface ServiceHighlight {
  id: number;
  title: string;
  description: string;
}

export interface ServiceItemModel {
  id: string;
  title: string;
  category: string;
  price: string;
  duration: string;
  imageURL: string;
  shortDescription: string;
  description: string;
  isPublic: boolean;
  features: string[];
}

export interface ServiceProcessStep {
  id: number;
  title: string;
  description: string;
}

export interface ServicePackage {
  id: string;
  name: string;
  price: string;
  description: string;
  popular: boolean;
  isPublic: boolean;
  features: string[];
}
export interface ServiceCommon {
  eyebrow: string;
  title: string;
  description: string;
  buttonText: string;
  buttonLink: string;
  imageURL: string;
}
export interface ServicesContent {
  header: ServiceCommon;
  introduction: ServiceSection;
  highlights: ServiceHighlight[];
  services: ServiceItemModel[];
  process: ServiceProcessStep[];
  packages: ServicePackage[];
  footer: ServiceCommon;
}

export const INITIAL_SERVICES_CONTENT: ServicesContent = {
  header: {
    eyebrow: "",
    title: "",
    description: "",
    buttonText: "",
    buttonLink: "",
    imageURL: "",
  },
  introduction: {
    eyebrow: "",
    title: "",
    description: "",
  },
  highlights: [],
  services: [],
  process: [],
  packages: [],
  footer: {
    eyebrow: "",
    title: "",
    imageURL: "",
    description: "",
    buttonText: "",
    buttonLink: "",
  },
};

export const navItems = [
  { key: "header" as const, label: "Page Header", icon: ImagePlus },
  { key: "introduction" as const, label: "Introduction", icon: BriefcaseBusiness },
  { key: "highlights" as const, label: "Highlights", icon: ListChecks },
  { key: "services" as const, label: "Services", icon: BriefcaseBusiness },
  { key: "process" as const, label: "Our Process", icon: Workflow },
  { key: "packages" as const, label: "Packages", icon: Package },
  { key: "footer" as const, label: "Call to Action", icon: Eye },
];

export type ServiceStatusFilter = "All" | "Published" | "Draft";

export type ServicePaginationFilters = {
  category: string;
  status?: ServiceStatusFilter | "";
};

export const serviceFilterConfig: PaginationFilterConfig<ServicePaginationFilters>[] = [
  {
    key: "category",
    label: "Category",
    options: [],
  },
  {
    key: "status",
    label: "Status",
    options: [
      { label: "Published", value: "Published" },
      { label: "Draft", value: "Draft" },
    ],
  },
];
