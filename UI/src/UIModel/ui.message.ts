export interface MessageModel {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  service: string;
  date: string;
  read: boolean;
  archived: boolean;
  contactMethod: string;
}

export const initialMessageForm: MessageModel = {
  id: "",
  name: "",
  email: "",
  phone: "",
  service: "",
  date: "",
  contactMethod: "Email",
  subject: "",
  message: "",
  archived: false,
  read: false,
};
