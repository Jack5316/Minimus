// Custom type declarations for Next.js API routes
declare namespace NextApiRoute {
  interface Params {
    id?: string;
    [key: string]: string | undefined;
  }
  
  interface Context {
    params: Params;
  }
}