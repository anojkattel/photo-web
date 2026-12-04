import type { MessageModel } from "../UIModel/ui.message";
import ApiService, { type ApiResponse } from "../utility/api.service.utility";

export default function MessageServices() {
  const api = ApiService();

  async function getMessages(): Promise<MessageModel[]> {
    const result = await api.get<ApiResponse<MessageModel[]>>("/message/getMessage");
    return result.data;
  }

  async function CreateNewMessage(messageData: MessageModel): Promise<MessageModel> {
    await api.post<ApiResponse<MessageModel>, MessageModel>(
      "/message/createNewMessage",
      messageData
    );
    return messageData;
  }

  async function UpdateMessages(messageData: MessageModel): Promise<MessageModel[]> {
    const result = await api.post<ApiResponse<MessageModel[]>, MessageModel>(
      "/message/updateMessages",
      messageData
    );
    return result.data;
  }

  async function DeleteMessage(id: string): Promise<MessageModel[]> {
    const result = await api.delete<ApiResponse<MessageModel[]>>(
      `/message/deleteMessage/${encodeURIComponent(id)}`
    );
    return result.data;
  }
  return {
    getMessages,
    CreateNewMessage,
    UpdateMessages,
    DeleteMessage,
  };
}
