import { ContactContent } from '../model/contact.model.js';
import FileService from './file.servcice.js';

function ContactService() {
  const file = FileService<ContactContent>('contact');

  //GET contact content
  async function getContactContent(): Promise<ContactContent | null> {
    return await file.readFile();
  }

  //Create/update contact content

  async function createUpdateContactService(
    content: ContactContent,
  ): Promise<ContactContent> {
    await file.writeFile(content);
    return content;
  }

  return {
    getContactContent,
    createUpdateContactService,
  };
}
export type CONTACTSERVICETYPE = ReturnType<typeof ContactService>;
export default ContactService;
