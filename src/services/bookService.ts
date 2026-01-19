import { BookServiceClient } from "../generated/BookServiceClientPb";
import * as book_pb from "../generated/book_pb";
import type { ListBooksResponse, Book } from "../types/book";
import { parseGrpcError, ValidationError, logError } from "../utils/errors";
import { config } from "../config/env";

class BookService {
  private client: BookServiceClient;

  constructor() {
    this.client = new BookServiceClient(config.grpcEndpoint, null, null);
  }

  async listBooks(request: {
    page: number;
    page_size: number;
    search_query?: string;
  }): Promise<ListBooksResponse> {
    // Validate input
    if (request.page < 1) {
      throw new ValidationError("Page number must be at least 1", {
        page: request.page,
      });
    }
    if (
      request.page_size < config.pagination.minPageSize ||
      request.page_size > config.pagination.maxPageSize
    ) {
      throw new ValidationError(
        `Page size must be between ${config.pagination.minPageSize} and ${config.pagination.maxPageSize}`,
        { page_size: request.page_size }
      );
    }

    return new Promise<ListBooksResponse>((resolve, reject) => {
      const req = new book_pb.ListBooksRequest();
      req.setPage(request.page);
      req.setPageSize(request.page_size);
      if (request.search_query) {
        req.setSearchQuery(request.search_query);
      }

      this.client.listBooks(req, {}, (err, response) => {
        if (err) {
          const appError = parseGrpcError(err, "listBooks");
          logError(appError, { request });
          reject(appError);
          return;
        }

        if (!response) {
          const appError = parseGrpcError(
            new Error("No response from server"),
            "listBooks"
          );
          logError(appError, { request });
          reject(appError);
          return;
        }

        const books: Book[] = response.getBooksList().map((book) => ({
          book_id: book.getBookId(),
          title: book.getTitle(),
          author: book.getAuthor(),
          isbn: book.getIsbn(),
          publication_year: book.getPublicationYear(),
          publisher: book.getPublisher(),
          genre: book.getGenre(),
          description: book.getDescription(),
          price: book.getPrice(),
          pages: book.getPages(),
          status: book.getStatus(),
          created_at: book.getCreatedAt(),
          updated_at: book.getUpdatedAt(),
        }));

        resolve({
          books,
          total_count: response.getTotalCount(),
          page: response.getPage(),
          page_size: response.getPageSize(),
        });
      });
    });
  }

  async createBook(request: {
    title: string;
    author: string;
    isbn: string;
    publication_year: number;
    publisher: string;
    genre: string;
    description: string;
    price: number;
    pages: number;
  }): Promise<Book> {
    // Validate input
    if (!request.title?.trim()) {
      throw new ValidationError("Title is required");
    }
    if (!request.author?.trim()) {
      throw new ValidationError("Author is required");
    }
    if (!request.isbn?.trim()) {
      throw new ValidationError("ISBN is required");
    }
    if (request.price < config.validation.minPrice) {
      throw new ValidationError("Price cannot be negative", {
        price: request.price,
      });
    }
    if (request.pages < config.validation.minPages) {
      throw new ValidationError(
        `Pages must be at least ${config.validation.minPages}`,
        { pages: request.pages }
      );
    }

    return new Promise((resolve, reject) => {
      const req = new book_pb.CreateBookRequest();
      req.setTitle(request.title);
      req.setAuthor(request.author);
      req.setIsbn(request.isbn);
      req.setPublicationYear(request.publication_year);
      req.setPublisher(request.publisher);
      req.setGenre(request.genre);
      req.setDescription(request.description);
      req.setPrice(request.price);
      req.setPages(request.pages);

      this.client.createBook(req, {}, (err, response) => {
        if (err) {
          const appError = parseGrpcError(err, "createBook");
          logError(appError, { request });
          reject(appError);
          return;
        }

        if (!response) {
          const appError = parseGrpcError(
            new Error("No response from server"),
            "createBook"
          );
          logError(appError, { request });
          reject(appError);
          return;
        }

        resolve({
          book_id: response.getBookId(),
          title: response.getTitle(),
          author: response.getAuthor(),
          isbn: response.getIsbn(),
          publication_year: response.getPublicationYear(),
          publisher: response.getPublisher(),
          genre: response.getGenre(),
          description: response.getDescription(),
          price: response.getPrice(),
          pages: response.getPages(),
          status: response.getStatus(),
          created_at: response.getCreatedAt(),
          updated_at: response.getUpdatedAt(),
        });
      });
    });
  }

  async updateBook(
    book_id: string,
    updates: Partial<{
      title: string;
      author: string;
      isbn: string;
      publication_year: number;
      publisher: string;
      genre: string;
      description: string;
      price: number;
      pages: number;
      status: number;
    }>
  ): Promise<Book> {
    // Validate input
    if (!book_id?.trim()) {
      throw new ValidationError("Book ID is required");
    }
    if (
      updates.price !== undefined &&
      updates.price < config.validation.minPrice
    ) {
      throw new ValidationError("Price cannot be negative", {
        price: updates.price,
      });
    }
    if (
      updates.pages !== undefined &&
      updates.pages < config.validation.minPages
    ) {
      throw new ValidationError(
        `Pages must be at least ${config.validation.minPages}`,
        { pages: updates.pages }
      );
    }

    return new Promise((resolve, reject) => {
      const req = new book_pb.UpdateBookRequest();
      req.setBookId(book_id);
      if (updates.title !== undefined) req.setTitle(updates.title);
      if (updates.author !== undefined) req.setAuthor(updates.author);
      if (updates.isbn !== undefined) req.setIsbn(updates.isbn);
      if (updates.publication_year !== undefined)
        req.setPublicationYear(updates.publication_year);
      if (updates.publisher !== undefined) req.setPublisher(updates.publisher);
      if (updates.genre !== undefined) req.setGenre(updates.genre);
      if (updates.description !== undefined)
        req.setDescription(updates.description);
      if (updates.price !== undefined) req.setPrice(updates.price);
      if (updates.pages !== undefined) req.setPages(updates.pages);
      if (updates.status !== undefined) req.setStatus(updates.status);

      this.client.updateBook(req, {}, (err, response) => {
        if (err) {
          const appError = parseGrpcError(err, "updateBook");
          logError(appError, { book_id, updates });
          reject(appError);
          return;
        }

        if (!response) {
          const appError = parseGrpcError(
            new Error("No response from server"),
            "updateBook"
          );
          logError(appError, { book_id, updates });
          reject(appError);
          return;
        }

        resolve({
          book_id: response.getBookId(),
          title: response.getTitle(),
          author: response.getAuthor(),
          isbn: response.getIsbn(),
          publication_year: response.getPublicationYear(),
          publisher: response.getPublisher(),
          genre: response.getGenre(),
          description: response.getDescription(),
          price: response.getPrice(),
          pages: response.getPages(),
          status: response.getStatus(),
          created_at: response.getCreatedAt(),
          updated_at: response.getUpdatedAt(),
        });
      });
    });
  }

  async deleteBook(book_id: string): Promise<void> {
    // Validate input
    if (!book_id?.trim()) {
      throw new ValidationError("Book ID is required");
    }

    return new Promise((resolve, reject) => {
      const req = new book_pb.DeleteBookRequest();
      req.setBookId(book_id);

      this.client.deleteBook(req, {}, (err) => {
        if (err) {
          const appError = parseGrpcError(err, "deleteBook");
          logError(appError, { book_id });
          reject(appError);
          return;
        }

        resolve();
      });
    });
  }
}

export const bookService = new BookService();
