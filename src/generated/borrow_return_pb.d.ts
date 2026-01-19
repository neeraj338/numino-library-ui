import * as jspb from 'google-protobuf'



export class BorrowRequest extends jspb.Message {
  getBookId(): string;
  setBookId(value: string): BorrowRequest;

  getMemberId(): string;
  setMemberId(value: string): BorrowRequest;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): BorrowRequest.AsObject;
  static toObject(includeInstance: boolean, msg: BorrowRequest): BorrowRequest.AsObject;
  static serializeBinaryToWriter(message: BorrowRequest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): BorrowRequest;
  static deserializeBinaryFromReader(message: BorrowRequest, reader: jspb.BinaryReader): BorrowRequest;
}

export namespace BorrowRequest {
  export type AsObject = {
    bookId: string,
    memberId: string,
  }
}

export class BorrowRecord extends jspb.Message {
  getBorrowId(): string;
  setBorrowId(value: string): BorrowRecord;

  getBookId(): string;
  setBookId(value: string): BorrowRecord;

  getMemberId(): string;
  setMemberId(value: string): BorrowRecord;

  getDateBorrowed(): string;
  setDateBorrowed(value: string): BorrowRecord;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): BorrowRecord.AsObject;
  static toObject(includeInstance: boolean, msg: BorrowRecord): BorrowRecord.AsObject;
  static serializeBinaryToWriter(message: BorrowRecord, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): BorrowRecord;
  static deserializeBinaryFromReader(message: BorrowRecord, reader: jspb.BinaryReader): BorrowRecord;
}

export namespace BorrowRecord {
  export type AsObject = {
    borrowId: string,
    bookId: string,
    memberId: string,
    dateBorrowed: string,
  }
}

export class ReturnRequest extends jspb.Message {
  getBookId(): string;
  setBookId(value: string): ReturnRequest;

  getMemberId(): string;
  setMemberId(value: string): ReturnRequest;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ReturnRequest.AsObject;
  static toObject(includeInstance: boolean, msg: ReturnRequest): ReturnRequest.AsObject;
  static serializeBinaryToWriter(message: ReturnRequest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ReturnRequest;
  static deserializeBinaryFromReader(message: ReturnRequest, reader: jspb.BinaryReader): ReturnRequest;
}

export namespace ReturnRequest {
  export type AsObject = {
    bookId: string,
    memberId: string,
  }
}

export class GetBorrowerByBookIdRequest extends jspb.Message {
  getBookId(): string;
  setBookId(value: string): GetBorrowerByBookIdRequest;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): GetBorrowerByBookIdRequest.AsObject;
  static toObject(includeInstance: boolean, msg: GetBorrowerByBookIdRequest): GetBorrowerByBookIdRequest.AsObject;
  static serializeBinaryToWriter(message: GetBorrowerByBookIdRequest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): GetBorrowerByBookIdRequest;
  static deserializeBinaryFromReader(message: GetBorrowerByBookIdRequest, reader: jspb.BinaryReader): GetBorrowerByBookIdRequest;
}

export namespace GetBorrowerByBookIdRequest {
  export type AsObject = {
    bookId: string,
  }
}

export class BorrowerInfo extends jspb.Message {
  getBorrowId(): string;
  setBorrowId(value: string): BorrowerInfo;

  getBookId(): string;
  setBookId(value: string): BorrowerInfo;

  getMemberId(): string;
  setMemberId(value: string): BorrowerInfo;

  getDateBorrowed(): string;
  setDateBorrowed(value: string): BorrowerInfo;

  getMemberName(): string;
  setMemberName(value: string): BorrowerInfo;

  getMemberEmail(): string;
  setMemberEmail(value: string): BorrowerInfo;

  getMemberPhoneNo(): string;
  setMemberPhoneNo(value: string): BorrowerInfo;

  getMemberAddress(): string;
  setMemberAddress(value: string): BorrowerInfo;

  getBookName(): string;
  setBookName(value: string): BorrowerInfo;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): BorrowerInfo.AsObject;
  static toObject(includeInstance: boolean, msg: BorrowerInfo): BorrowerInfo.AsObject;
  static serializeBinaryToWriter(message: BorrowerInfo, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): BorrowerInfo;
  static deserializeBinaryFromReader(message: BorrowerInfo, reader: jspb.BinaryReader): BorrowerInfo;
}

export namespace BorrowerInfo {
  export type AsObject = {
    borrowId: string,
    bookId: string,
    memberId: string,
    dateBorrowed: string,
    memberName: string,
    memberEmail: string,
    memberPhoneNo: string,
    memberAddress: string,
    bookName: string,
  }
}

export class ListAllBorrowRequest extends jspb.Message {
  getPageSize(): number;
  setPageSize(value: number): ListAllBorrowRequest;

  getPageNumber(): number;
  setPageNumber(value: number): ListAllBorrowRequest;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ListAllBorrowRequest.AsObject;
  static toObject(includeInstance: boolean, msg: ListAllBorrowRequest): ListAllBorrowRequest.AsObject;
  static serializeBinaryToWriter(message: ListAllBorrowRequest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ListAllBorrowRequest;
  static deserializeBinaryFromReader(message: ListAllBorrowRequest, reader: jspb.BinaryReader): ListAllBorrowRequest;
}

export namespace ListAllBorrowRequest {
  export type AsObject = {
    pageSize: number,
    pageNumber: number,
  }
}

export class ListAllBorrowResponse extends jspb.Message {
  getBorrowsList(): Array<BorrowerInfo>;
  setBorrowsList(value: Array<BorrowerInfo>): ListAllBorrowResponse;
  clearBorrowsList(): ListAllBorrowResponse;
  addBorrows(value?: BorrowerInfo, index?: number): BorrowerInfo;

  getTotalCount(): number;
  setTotalCount(value: number): ListAllBorrowResponse;

  getPageNumber(): number;
  setPageNumber(value: number): ListAllBorrowResponse;

  getPageSize(): number;
  setPageSize(value: number): ListAllBorrowResponse;

  getTotalPages(): number;
  setTotalPages(value: number): ListAllBorrowResponse;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ListAllBorrowResponse.AsObject;
  static toObject(includeInstance: boolean, msg: ListAllBorrowResponse): ListAllBorrowResponse.AsObject;
  static serializeBinaryToWriter(message: ListAllBorrowResponse, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ListAllBorrowResponse;
  static deserializeBinaryFromReader(message: ListAllBorrowResponse, reader: jspb.BinaryReader): ListAllBorrowResponse;
}

export namespace ListAllBorrowResponse {
  export type AsObject = {
    borrowsList: Array<BorrowerInfo.AsObject>,
    totalCount: number,
    pageNumber: number,
    pageSize: number,
    totalPages: number,
  }
}

export class BorrowHistoryRecord extends jspb.Message {
  getHistoryId(): string;
  setHistoryId(value: string): BorrowHistoryRecord;

  getBookId(): string;
  setBookId(value: string): BorrowHistoryRecord;

  getMemberId(): string;
  setMemberId(value: string): BorrowHistoryRecord;

  getBorrowedDate(): string;
  setBorrowedDate(value: string): BorrowHistoryRecord;

  getReturnDate(): string;
  setReturnDate(value: string): BorrowHistoryRecord;

  getStatus(): BorrowStatus;
  setStatus(value: BorrowStatus): BorrowHistoryRecord;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): BorrowHistoryRecord.AsObject;
  static toObject(includeInstance: boolean, msg: BorrowHistoryRecord): BorrowHistoryRecord.AsObject;
  static serializeBinaryToWriter(message: BorrowHistoryRecord, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): BorrowHistoryRecord;
  static deserializeBinaryFromReader(message: BorrowHistoryRecord, reader: jspb.BinaryReader): BorrowHistoryRecord;
}

export namespace BorrowHistoryRecord {
  export type AsObject = {
    historyId: string,
    bookId: string,
    memberId: string,
    borrowedDate: string,
    returnDate: string,
    status: BorrowStatus,
  }
}

export enum BorrowStatus { 
  BORROWED = 0,
  RETURNED = 1,
}
