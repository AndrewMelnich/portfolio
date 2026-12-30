import type { ICase } from '@/entities/case';

type TextPair = [title: string, text: string];

export type ServicePage = {
    slug: string;
    offer: 0 | 1 | 2 | 3 | 4;
    heroShape?: string;
    motionHint?: string;
    title: string;
    description: string;
    heading: [string, string];
    intro: string;
    pricing: TextPair;
    projectsTitle: string;
    projects: (Pick<ICase, 'slug' | 'title' | 'teaser'> & { image: NonNullable<ICase['image']> })[];
    structureTitle: string;
    structure: TextPair[];
    author?: [heading: string, experience: string, work: string];
    stepsTitle: string;
    steps: TextPair[];
    questions: TextPair[];
    contact: TextPair;
};

export type ServiceProps = { service: ServicePage };
export type RawProps = Partial<ServiceProps>;
