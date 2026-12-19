export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "list"; items: string[] }
  | { type: "note"; text: string };
export type Chapter = { title: string; blocks: Block[] };
export type Question = { q: string; options: string[]; answer: number; explain: string };
export type Subject = {
  slug: string;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  chapters: Chapter[];
  quiz: Question[];
};
