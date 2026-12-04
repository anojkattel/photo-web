import { Building2, Clock, Contact, Globe, Phone } from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaPinterestP,
  FaTicket,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";

export interface BusinessHour {
  day: string;
  open: string;
  close: string;
  closed: boolean;
}

export interface SocialLink {
  socialMediaName: string;
  url: string;
  username: string;
  icon: string;
}

export interface ContactContent {
  studioName: string;
  tagline: string;

  // General Information
  address: string;
  mapUrl: string;
  website: string;

  // Contact Information
  phones: string[];
  emails: string[];
  whatsapp: string;

  // Business Hours
  businessHours: BusinessHour[];

  // Social Media
  socialLinks: SocialLink[];

  // Public Contact Form
  services: string[];
  contactFormEnabled: boolean;

  // Public Page Content
  introTitle: string;
  introDescription: string;
  responseTime: string;
  appointmentDescription: string;
}

export const INITIAL_CONTACT_CONTENT: ContactContent = {
  studioName: "",
  tagline: "",
  address: "",
  mapUrl: "",
  website: "",
  phones: [],
  emails: [],
  whatsapp: "",
  businessHours: [],
  socialLinks: [],
  services: [],
  contactFormEnabled: true,
  introTitle: "",
  introDescription: "",
  responseTime: "",
  appointmentDescription: "",
};
export const defaultContact = {
  studioName: "LensStudio Photography",
  tagline: "Capturing moments, creating memories.",
  phones: ["+977 980-000-0000"],
  emails: ["hello@lensstudio.demo"],
  address: "Thamel, Kathmandu, Nepal",
  mapUrl: "https://maps.google.com/?q=Thamel+Kathmandu+Nepal",
  website: "https://lensstudio.demo",
  whatsapp: "9779800000000",
  socialLinks: {
    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
    youtube: "https://youtube.com/",
    tiktok: "https://tiktok.com/",
  },
  businessHours: [
    { day: "Monday", open: "09:00", close: "18:00", closed: false },
    { day: "Tuesday", open: "09:00", close: "18:00", closed: false },
    { day: "Wednesday", open: "09:00", close: "18:00", closed: false },
    { day: "Thursday", open: "09:00", close: "18:00", closed: false },
    { day: "Friday", open: "09:00", close: "18:00", closed: false },
    { day: "Saturday", open: "10:00", close: "16:00", closed: false },
    { day: "Sunday", open: "09:00", close: "18:00", closed: true },
  ],
};

export type TabId = "general" | "contact" | "hours" | "social";

export type Tab = {
  id: TabId;
  label: string;
  icon: typeof Building2;
};

export const TABS: Tab[] = [
  { id: "general", label: "General Information", icon: Building2 },
  { id: "contact", label: "Contact Information", icon: Contact },
  { id: "hours", label: "Business Hours", icon: Clock },
  { id: "social", label: "Social Media", icon: Globe },
];

export const SOCIAL_ICON_OPTIONS = [
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "youtube", label: "YouTube" },
  { value: "tiktok", label: "TikTok" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "x", label: "X" },
  { value: "pinterest", label: "Pinterest" },
];
export const CONTACT_TABS: Tab[] = [
  { id: "general", label: "General Information", icon: Building2 },
  { id: "contact", label: "Contact Information", icon: Phone },
  { id: "hours", label: "Business Hours", icon: Clock },
  { id: "social", label: "Social Media", icon: Globe },
];

export const SOCIAL_ICONS: Record<string, React.ElementType> = {
  instagram: FaInstagram,
  facebook: FaFacebookF,
  youtube: FaYoutube,
  tiktok: FaTicket,
  linkedin: FaLinkedinIn,
  pinterest: FaPinterestP,
  x: FaXTwitter,
};
