import { CommonModel } from './common.model.js';
export interface AboutContent {
  id: string;
  title: string;
  subTitle: string;
  imageURL: string;
  storyTitle: string;
  buttonText: string;
  buttonLink: string;
  yearsOfExperiance: string;
  storyDescription: string;
  mission: string;
  vision: string;
  stats: CommonModel[];
  values: CommonModel[];
}

// Input type for creating About content
export interface CreateAboutInput {
  title: string;
  subTitle: string;
  imageURL?: string;
  storyTitle: string;
  buttonText: string;
  buttonLink: string;
  yearsOfExperiance: string;
  storyDescription: string;
  mission: string;
  vision: string;
  stats?: Omit<CommonModel, 'id'>[];
  values?: Omit<CommonModel, 'id'>[];
}

// Input type for updating About content
export type UpdateAboutInput = Partial<CreateAboutInput>;
