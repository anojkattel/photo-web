export interface ServiceSection {
  eyebrow: string;
  title: string;
  description: string;
}

export interface ServiceHighlight {
  id: string;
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
  id: string;
  title: string;
  description: string;
}

export interface ServicePackage {
  id: string;
  name: string;
  price: string;
  description: string;
  popular: true;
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
