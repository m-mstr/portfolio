// No email until one is chosen at deploy.

export interface ContactContent {
  readonly heading: string;
  readonly message: string;
}

export const CONTACT: ContactContent = {
  heading: "Get in touch",
  message:
    "Email is the best way to reach me. I'm always glad to talk about data, engineering or anything on this site.",
};
