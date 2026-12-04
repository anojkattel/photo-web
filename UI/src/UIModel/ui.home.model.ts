import type { UICommon } from "./ui.common.model";

export class HomeContent {
  header?: HomeTop;
  introduction?: HomeSegment;
  statistics?: UICommon[];
  services?: HomeSegment;
  gallery?: HomeSegment;
  whyChooseUs?: WhyChooseUS;
  callToAction?: HomeSegment;
}
class HomeCommonSegment {
  eyebrow?: string;
  title?: string;
  description?: string;
}
class WhyChooseUS extends HomeCommonSegment {
  features?: UICommon[];
}
class HomeSegment extends HomeCommonSegment {
  imageURL?: string;
  buttonText?: string;
  buttonLink?: string;
}
class HomeTop extends HomeSegment {
  secondaryButtonText?: string;
  secondaryButtonLink?: string;
}
