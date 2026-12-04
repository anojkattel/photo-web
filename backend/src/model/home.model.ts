import { CommonModel } from './common.model.js';
export interface HomeContent {
  header: HomeTop;
  introduction: HomeSegment;
  statistics: CommonModel[];
  services: HomeSegment;
  gallery: HomeSegment;
  whyChooseUs: WhyChooseUS;
  callToAction: HomeSegment;
}
interface WhyChooseUS extends HomeCommonSegment {
  features: CommonModel[];
}
interface HomeTop extends HomeSegment {
  secondaryButtonText: string;
  secondaryButtonLink: string;
}
interface HomeSegment extends HomeCommonSegment {
  imageURL: string;
  buttonText: string;
  buttonLink: string;
}
interface HomeCommonSegment {
  eyebrow: string;
  title: string;
  description: string;
}

export type HomeUploadedFiles = {
  headerImage?: Express.Multer.File[];
  introductionImage?: Express.Multer.File[];
  servicesImage?: Express.Multer.File[];
  galleryImage?: Express.Multer.File[];
  callToActionImage?: Express.Multer.File[];
};
