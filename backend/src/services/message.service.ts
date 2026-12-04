import { NotFoundException } from '@nestjs/common';
import { MessageModel } from '../model/message.model.js';
import FileService from './file.servcice.js';

function MessageServices() {
  const file = FileService<MessageModel[]>('message');

  async function getMessages(): Promise<MessageModel[] | null> {
    const messageData = await file.readFile();
    return messageData;
  }

  async function CreateUpdateMessage(
    content: MessageModel,
  ): Promise<MessageModel[]> {
    const existingData = (await file.readFile()) ?? [];
    if (content.id) {
      const index = existingData.findIndex(
        (message) => message.id === content.id,
      );

      if (index === -1) {
        throw new NotFoundException(
          `Message with id "${content.id}" was not found.`,
        );
      }

      existingData[index] = {
        ...existingData[index],
        ...content,
      };
    } else {
      content.id = crypto.randomUUID();
      existingData.push(content);
    }

    await file.writeFile(existingData);

    return existingData;
  }

  async function deleteMessage(id: string): Promise<MessageModel[]> {
    const existingData = (await file.readFile()) ?? [];

    const updatedData = existingData.filter((message) => message.id !== id);

    if (updatedData.length === existingData.length) {
      throw new NotFoundException(`Message with id "${id}" was not found.`);
    }

    await file.writeFile(updatedData);

    return updatedData;
  }

  return {
    getMessages,
    CreateUpdateMessage,
    deleteMessage,
  };
}

export type MESSAGESERVICETYPE = ReturnType<typeof MessageServices>;
export default MessageServices;
