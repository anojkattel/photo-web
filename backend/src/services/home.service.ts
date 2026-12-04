import { getImageURL } from '../common/upload/image-upload-config.js';
import { HomeContent, HomeUploadedFiles } from '../model/home.model.js';
import FileService from './file.servcice.js';

function HomeService() {
  const file = FileService<HomeContent>('home');
  //Get Home Content
  async function getHomeContent(): Promise<HomeContent | null> {
    return await file.readFile();
  }
  //Create or update the home content
  async function createUpdateHomeContent(
    homeContent: HomeContent,
    files: HomeUploadedFiles,
  ): Promise<HomeContent> {
    const homeImageUrl = getImageURL('home');

    homeContent.header.imageURL = homeImageUrl(
      files.headerImage,
      homeContent.header.imageURL,
    );

    homeContent.introduction.imageURL = homeImageUrl(
      files.introductionImage,
      homeContent.introduction.imageURL,
    );

    homeContent.services.imageURL = homeImageUrl(
      files.servicesImage,
      homeContent.services.imageURL,
    );

    homeContent.gallery.imageURL = homeImageUrl(
      files.galleryImage,
      homeContent.gallery.imageURL,
    );

    homeContent.callToAction.imageURL = homeImageUrl(
      files.callToActionImage,
      homeContent.callToAction.imageURL,
    );

    const existingContent = await file.readFile();
    if (existingContent === null) {
      await file.writeFile(homeContent);
    } else {
      const updateContent: HomeContent = {
        ...existingContent,
        ...homeContent,
      };
      await file.writeFile(updateContent);
      return updateContent;
    }
    return homeContent;
  }
  return {
    getHomeContent,
    createUpdateHomeContent,
  };
}

export type HomeServiceType = ReturnType<typeof HomeService>;
export default HomeService;
