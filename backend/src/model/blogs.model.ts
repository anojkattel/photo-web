export interface BlogCommon {
  title: string;
  subTitle: string;
  description: string;
  imageURL: string;
  buttonLink?: string;
  buttonText?: string;
}
export interface BlogsItems extends BlogCommon {
  headline: string;
  category: string;
  excrpt: string;
  author: string;
  date: string;
  id: string;
  readTime: string;
  content: string;
}
export interface BlogsContent {
  header: BlogCommon;
  blogItems: BlogsItems[];
  footer: BlogCommon;
}
