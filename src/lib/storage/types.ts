export type StoredFile = {
  /** URL to render in an img or link. */
  url: string;
  /** Stable key used to delete the file later. */
  pathname: string;
};
