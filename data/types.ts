export type Locale = "en" | "vi";
export type Localized = Record<Locale, string>;

export type SocialId = "github" | "facebook" | "instagram" | "email";

export type Social = {
  id: SocialId;
  url: string;
};

export type Profile = {
  name: string;
  alias: string;
  displayName: string;
  roles: Record<Locale, string[]>;
  email: string;
  phone: string;
  location: Localized;
  locationMapUrl: string;
  education: {
    school: Localized;
    degree: Localized;
    years: string;
  };
  socials: Social[];
  cvPath: string;
  openToWork: boolean;
  facts: Localized[];
  funFacts: Localized[];
};
