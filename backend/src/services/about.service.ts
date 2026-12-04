import { randomUUID } from 'crypto';
import type {
  AboutContent,
  CreateAboutInput,
  UpdateAboutInput,
} from '../model/about.model.js';
import FileService from './file.servcice.js';
function AboutService() {
  const file = FileService<AboutContent>('about');
  // GET About content
  async function getAboutContent(): Promise<AboutContent | null> {
    return await file.readFile();
  }

  async function createAboutContent(
    content: CreateAboutInput,
  ): Promise<AboutContent> {
    const existingContent = await file.readFile();

    if (existingContent !== null) {
      throw new Error('About content already exists');
    }

    const newContent: AboutContent = {
      id: randomUUID(),
      title: content.title,
      subTitle: content.subTitle,
      imageURL: content.imageURL ?? '',
      storyTitle: content.storyTitle,
      storyDescription: content.storyDescription,
      mission: content.mission,
      vision: content.vision,
      buttonLink: content.buttonLink,
      buttonText: content.buttonText,
      yearsOfExperiance: content.yearsOfExperiance,
      stats: (content.stats ?? []).map((item) => ({
        id: randomUUID(),
        ...item,
      })),

      values: (content.values ?? []).map((item) => ({
        id: randomUUID(),
        ...item,
      })),
    };

    await file.writeFile(newContent);

    return newContent;
  }

  // UPDATE About content
  async function updateAboutContent(
    content: UpdateAboutInput,
  ): Promise<AboutContent> {
    const existingContent: AboutContent | null = await file.readFile();

    if (existingContent === null) {
      throw new Error('About content not found');
    }

    const updatedContent: AboutContent = {
      ...existingContent,
      ...content,

      // Preserve main ID
      id: existingContent.id,

      // Update stats while preserving existing IDs
      stats: content.stats
        ? content.stats.map((item, index) => ({
            ...item,
            id: existingContent.stats[index]?.id ?? randomUUID(),
          }))
        : existingContent.stats,

      // Update values while preserving existing IDs
      values: content.values
        ? content.values.map((item, index) => ({
            ...item,
            id: existingContent.values[index]?.id ?? randomUUID(),
          }))
        : existingContent.values,
    };

    await file.writeFile(updatedContent);

    return updatedContent;
  }

  return {
    getAboutContent,
    createAboutContent,
    updateAboutContent,
  };
}

export type AboutServiceType = ReturnType<typeof AboutService>;

export default AboutService;
