export interface Project {
  id: number;
  title: string;
  description: string;
  category: 'Angular' | 'React' | 'Vue' | 'JavaScript' | 'UI/UX';
  /** Base name of the WebP pair in public/img: `<image>-640.webp` and `<image>-1280.webp`. */
  image: string;
  imageWidth: number;
  imageHeight: number;
  tags: string[];
  github: string;
  demo: string;
  demoLabel: string;
  sourceLabel: string;
  features?: string[];
  detailedDescription?: string;
}
