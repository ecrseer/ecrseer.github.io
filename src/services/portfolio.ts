import { profile, projects } from '../mocks/portfolio';
import type { Profile, Project } from '../types/portfolio';

export function getProjects(): Promise<Project[]> {
  return Promise.resolve(projects.map((project) => ({
    ...project,
    technologies: [...project.technologies],
    repositories: project.repositories.map((repository) => ({ ...repository })),
  })));
}

export function getProjectById(id: string): Promise<Project | undefined> {
  const project = projects.find((item) => item.id === id);
  return Promise.resolve(project
    ? {
        ...project,
        technologies: [...project.technologies],
        repositories: project.repositories.map((repository) => ({ ...repository })),
      }
    : undefined);
}

export function getProfile(): Promise<Profile> {
  return Promise.resolve({
    ...profile,
    socials: profile.socials.map((social) => ({ ...social })),
  });
}
