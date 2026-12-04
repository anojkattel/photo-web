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
