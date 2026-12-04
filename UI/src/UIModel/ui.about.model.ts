import { UICommon } from "./ui.common.model";
export interface AboutContentPublic {
  title?: string;
  subTitle?: string;
  imageURL?: string;
  storyTitle?: string;
  buttonText?: string;
  buttonLink?: string;
  yearsOfExperiance?: string;
  storyDescription?: string;
  mission?: string;
  vision?: string;
  stats: UICommon[];
  values: UICommon[];
  updatedAt?: Date;
}
export interface AboutPageContent extends AboutContentPublic {
  id?: string;
}
