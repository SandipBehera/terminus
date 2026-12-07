export interface User {
  name: string;
  email: string;
  phone: string;
  projectName: string;
  /** What the visitor picked, e.g. "2 BHK" (The Line) or "Site visit" (The Pointe). */
  interest?: string;
  /** The Line's "I'd like to" choice, e.g. "Schedule a site visit". Empty if not chosen. */
  purpose?: string;
}
