export interface Project {
  id: string;
  name: string;
  description: string;
  category: string;
  technologies: string[];
  repositories: { label: string; url: string }[];
  demo?: string;
}

export interface Profile {
  name: string;
  education: string;
  location: string;
  socials: { label: string; url: string }[];
}
