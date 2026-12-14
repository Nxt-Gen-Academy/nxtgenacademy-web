import rawFaq from "./faq.json";

export interface NexAiFaqItem {
  q: string;
  a: string;
  items: string[];
  audio: string;
}

export const NEXAI_FAQS: NexAiFaqItem[] = rawFaq;
