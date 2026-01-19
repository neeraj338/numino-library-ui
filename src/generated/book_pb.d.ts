import * as jspb from 'google-protobuf'



export class Book extends jspb.Message {
  getBookId(): string;
  setBookId(value: string): Book;

  getTitle(): string;
  setTitle(value: string): Book;

  getAuthor(): string;
  setAuthor(value: string): Book;

  getIsbn(): string;
  setIsbn(value: string): Book;

  getPublicationYear(): number;
  setPublicationYear(value: number): Book;

  getPublisher(): string;
  setPublisher(value: string): Book;

  getGenre(): string;
  setGenre(value: string): Book;

  getDescription(): string;
  setDescription(value: string): Book;

  getPrice(): number;
  setPrice(value: number): Book;

  getPages(): number;
  setPages(value: number): Book;

  getStatus(): BookStatus;
  setStatus(value: BookStatus): Book;

  getCreatedAt(): string;
  setCreatedAt(value: string): Book;

  getUpdatedAt(): string;
  setUpdatedAt(value: string): Book;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): Book.AsObject;
  static toObject(includeInstance: boolean, msg: Book): Book.AsObject;
  static serializeBinaryToWriter(message: Book, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): Book;
  static deserializeBinaryFromReader(message: Book, reader: jspb.BinaryReader): Book;
}

export namespace Book {
  export type AsObject = {
    bookId: string,
    title: string,
    author: string,
    isbn: string,
    publicationYear: number,
    publisher: string,
    genre: string,
    description: string,
    price: number,
    pages: number,
    status: BookStatus,
    createdAt: string,
    updatedAt: string,
  }
}

export class CreateBookRequest extends jspb.Message {
  getTitle(): string;
  setTitle(value: string): CreateBookRequest;

  getAuthor(): string;
  setAuthor(value: string): CreateBookRequest;

  getIsbn(): string;
  setIsbn(value: string): CreateBookRequest;

  getPublicationYear(): number;
  setPublicationYear(value: number): CreateBookRequest;

  getPublisher(): string;
  setPublisher(value: string): CreateBookRequest;

  getGenre(): string;
  setGenre(value: string): CreateBookRequest;

  getDescription(): string;
  setDescription(value: string): CreateBookRequest;

  getPrice(): number;
  setPrice(value: number): CreateBookRequest;

  getPages(): number;
  setPages(value: number): CreateBookRequest;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): CreateBookRequest.AsObject;
  static toObject(includeInstance: boolean, msg: CreateBookRequest): CreateBookRequest.AsObject;
  static serializeBinaryToWriter(message: CreateBookRequest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): CreateBookRequest;
  static deserializeBinaryFromReader(message: CreateBookRequest, reader: jspb.BinaryReader): CreateBookRequest;
}

export namespace CreateBookRequest {
  export type AsObject = {
    title: string,
    author: string,
    isbn: string,
    publicationYear: number,
    publisher: string,
    genre: string,
    description: string,
    price: number,
    pages: number,
  }
}

export class GetBookRequest extends jspb.Message {
  getBookId(): string;
  setBookId(value: string): GetBookRequest;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): GetBookRequest.AsObject;
  static toObject(includeInstance: boolean, msg: GetBookRequest): GetBookRequest.AsObject;
  static serializeBinaryToWriter(message: GetBookRequest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): GetBookRequest;
  static deserializeBinaryFromReader(message: GetBookRequest, reader: jspb.BinaryReader): GetBookRequest;
}

export namespace GetBookRequest {
  export type AsObject = {
    bookId: string,
  }
}

export class UpdateBookRequest extends jspb.Message {
  getBookId(): string;
  setBookId(value: string): UpdateBookRequest;

  getTitle(): string;
  setTitle(value: string): UpdateBookRequest;

  getAuthor(): string;
  setAuthor(value: string): UpdateBookRequest;

  getIsbn(): string;
  setIsbn(value: string): UpdateBookRequest;

  getPublicationYear(): number;
  setPublicationYear(value: number): UpdateBookRequest;

  getPublisher(): string;
  setPublisher(value: string): UpdateBookRequest;

  getGenre(): string;
  setGenre(value: string): UpdateBookRequest;

  getDescription(): string;
  setDescription(value: string): UpdateBookRequest;

  getPrice(): number;
  setPrice(value: number): UpdateBookRequest;

  getPages(): number;
  setPages(value: number): UpdateBookRequest;

  getStatus(): BookStatus;
  setStatus(value: BookStatus): UpdateBookRequest;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): UpdateBookRequest.AsObject;
  static toObject(includeInstance: boolean, msg: UpdateBookRequest): UpdateBookRequest.AsObject;
  static serializeBinaryToWriter(message: UpdateBookRequest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): UpdateBookRequest;
  static deserializeBinaryFromReader(message: UpdateBookRequest, reader: jspb.BinaryReader): UpdateBookRequest;
}

export namespace UpdateBookRequest {
  export type AsObject = {
    bookId: string,
    title: string,
    author: string,
    isbn: string,
    publicationYear: number,
    publisher: string,
    genre: string,
    description: string,
    price: number,
    pages: number,
    status: BookStatus,
  }
}

export class DeleteBookRequest extends jspb.Message {
  getBookId(): string;
  setBookId(value: string): DeleteBookRequest;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): DeleteBookRequest.AsObject;
  static toObject(includeInstance: boolean, msg: DeleteBookRequest): DeleteBookRequest.AsObject;
  static serializeBinaryToWriter(message: DeleteBookRequest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): DeleteBookRequest;
  static deserializeBinaryFromReader(message: DeleteBookRequest, reader: jspb.BinaryReader): DeleteBookRequest;
}

export namespace DeleteBookRequest {
  export type AsObject = {
    bookId: string,
  }
}

export class ListBooksRequest extends jspb.Message {
  getPage(): number;
  setPage(value: number): ListBooksRequest;

  getPageSize(): number;
  setPageSize(value: number): ListBooksRequest;

  getSearchQuery(): string;
  setSearchQuery(value: string): ListBooksRequest;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ListBooksRequest.AsObject;
  static toObject(includeInstance: boolean, msg: ListBooksRequest): ListBooksRequest.AsObject;
  static serializeBinaryToWriter(message: ListBooksRequest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ListBooksRequest;
  static deserializeBinaryFromReader(message: ListBooksRequest, reader: jspb.BinaryReader): ListBooksRequest;
}

export namespace ListBooksRequest {
  export type AsObject = {
    page: number,
    pageSize: number,
    searchQuery: string,
  }
}

export class ListBooksResponse extends jspb.Message {
  getBooksList(): Array<Book>;
  setBooksList(value: Array<Book>): ListBooksResponse;
  clearBooksList(): ListBooksResponse;
  addBooks(value?: Book, index?: number): Book;

  getTotalCount(): number;
  setTotalCount(value: number): ListBooksResponse;

  getPage(): number;
  setPage(value: number): ListBooksResponse;

  getPageSize(): number;
  setPageSize(value: number): ListBooksResponse;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ListBooksResponse.AsObject;
  static toObject(includeInstance: boolean, msg: ListBooksResponse): ListBooksResponse.AsObject;
  static serializeBinaryToWriter(message: ListBooksResponse, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ListBooksResponse;
  static deserializeBinaryFromReader(message: ListBooksResponse, reader: jspb.BinaryReader): ListBooksResponse;
}

export namespace ListBooksResponse {
  export type AsObject = {
    booksList: Array<Book.AsObject>,
    totalCount: number,
    page: number,
    pageSize: number,
  }
}

export class EmptyResponse extends jspb.Message {
  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): EmptyResponse.AsObject;
  static toObject(includeInstance: boolean, msg: EmptyResponse): EmptyResponse.AsObject;
  static serializeBinaryToWriter(message: EmptyResponse, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): EmptyResponse;
  static deserializeBinaryFromReader(message: EmptyResponse, reader: jspb.BinaryReader): EmptyResponse;
}

export namespace EmptyResponse {
  export type AsObject = {
  }
}

export enum BookStatus { 
  AVAILABLE = 0,
  BORROWED = 1,
}
