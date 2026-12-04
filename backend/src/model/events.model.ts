export interface EventItemModel {
  id: string;
  title: string;
  category: string;
  time: string;
  date: Date;
  venue: string;
  imageURL: string;
  decription: string;
  status: string;
  featured: boolean;
}
export interface CommonDetail {
  title: string;
  subTitle: string;
  imageURL: string;
  description: string;
  buttonLink: string;
  buttonText: string;
}
export interface EventContent {
  header: CommonDetail;
  eventItems: EventItemModel[];
  footer: CommonDetail;
}
