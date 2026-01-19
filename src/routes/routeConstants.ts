export const ROUTES = {
  ROOT: "/",
  BOOKS: "/books",
  MEMBERS: "/members",
  BORROWS: "/borrows",
} as const;

export type RouteKey = keyof typeof ROUTES;

export default ROUTES;
