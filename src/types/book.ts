// TypeScript type definitions based on proto files
// These will be replaced by generated types once you run proto:generate

export enum BookStatus {
  AVAILABLE = 0,
  BORROWED = 1,
}

export interface Book {
  book_id: string;
  title: string;
  author: string;
  isbn: string;
  publication_year: number;
  publisher: string;
  genre: string;
  description: string;
  price: number;
  pages: number;
  status: BookStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateBookRequest {
  title: string;
  author: string;
  isbn: string;
  publication_year: number;
  publisher: string;
  genre: string;
  description: string;
  price: number;
  pages: number;
}

export interface ListBooksRequest {
  page: number;
  page_size: number;
  search_query?: string;
}

export interface ListBooksResponse {
  books: Book[];
  total_count: number;
  page: number;
  page_size: number;
}
