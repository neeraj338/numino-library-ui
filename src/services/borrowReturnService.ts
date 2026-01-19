import { BorrowReturnServiceClient } from "../generated/Borrow_returnServiceClientPb";
import {
  BorrowRequest,
  ReturnRequest,
  GetBorrowerByBookIdRequest,
  ListAllBorrowRequest,
} from "../generated/borrow_return_pb";
import { parseGrpcError, ValidationError, logError } from "../utils/errors";
import { config } from "../config/env";

class BorrowReturnService {
  private client: BorrowReturnServiceClient;

  constructor() {
    this.client = new BorrowReturnServiceClient(
      config.grpcEndpoint,
      null,
      null
    );
  }

  async borrowBook(bookId: string, memberId: string): Promise<any> {
    // Validate inputs
    if (!bookId || typeof bookId !== "string" || !bookId.trim()) {
      throw new ValidationError("Invalid book ID", {
        bookId,
        type: typeof bookId,
      });
    }
    if (!memberId || typeof memberId !== "string" || !memberId.trim()) {
      throw new ValidationError("Invalid member ID", {
        memberId,
        type: typeof memberId,
      });
    }

    return new Promise((resolve, reject) => {
      const req = new BorrowRequest();
      req.setBookId(String(bookId).trim());
      req.setMemberId(String(memberId).trim());

      this.client.borrowBook(req, {}, (err, response) => {
        if (err) {
          const appError = parseGrpcError(err, "borrowBook");
          logError(appError, { bookId, memberId });
          reject(appError);
          return;
        }

        if (!response) {
          const appError = parseGrpcError(
            new Error("No response from server"),
            "borrowBook"
          );
          logError(appError, { bookId, memberId });
          reject(appError);
          return;
        }

        resolve({
          borrow_id: response.getBorrowId(),
          book_id: response.getBookId(),
          member_id: response.getMemberId(),
          date_borrowed: response.getDateBorrowed(),
        });
      });
    });
  }

  async returnBook(bookId: string, memberId: string): Promise<any> {
    // Validate inputs
    if (!bookId || typeof bookId !== "string" || !bookId.trim()) {
      throw new ValidationError("Invalid book ID", {
        bookId,
        type: typeof bookId,
      });
    }
    if (!memberId || typeof memberId !== "string" || !memberId.trim()) {
      throw new ValidationError("Invalid member ID", {
        memberId,
        type: typeof memberId,
      });
    }

    return new Promise((resolve, reject) => {
      const req = new ReturnRequest();
      req.setBookId(String(bookId).trim());
      req.setMemberId(String(memberId).trim());

      this.client.returnBook(req, {}, (err, response) => {
        if (err) {
          const appError = parseGrpcError(err, "returnBook");
          logError(appError, { bookId, memberId });
          reject(appError);
          return;
        }

        if (!response) {
          const appError = parseGrpcError(
            new Error("No response from server"),
            "returnBook"
          );
          logError(appError, { bookId, memberId });
          reject(appError);
          return;
        }

        resolve({
          history_id: response.getHistoryId(),
          book_id: response.getBookId(),
          member_id: response.getMemberId(),
          borrowed_date: response.getBorrowedDate(),
          return_date: response.getReturnDate(),
          status: response.getStatus(),
        });
      });
    });
  }

  async getBorrowerByBookId(bookId: string): Promise<any> {
    // Validate input
    if (!bookId || typeof bookId !== "string" || !bookId.trim()) {
      throw new ValidationError("Invalid book ID", {
        bookId,
        type: typeof bookId,
      });
    }

    return new Promise((resolve, reject) => {
      const req = new GetBorrowerByBookIdRequest();
      req.setBookId(String(bookId).trim());

      this.client.getBorrowerByBookId(req, {}, (err, response) => {
        if (err) {
          const appError = parseGrpcError(err, "getBorrowerByBookId");
          logError(appError, { bookId });
          reject(appError);
          return;
        }

        if (!response) {
          const appError = parseGrpcError(
            new Error("No response from server"),
            "getBorrowerByBookId"
          );
          logError(appError, { bookId });
          reject(appError);
          return;
        }

        resolve({
          borrow_id: response.getBorrowId(),
          book_id: response.getBookId(),
          member_id: response.getMemberId(),
          date_borrowed: response.getDateBorrowed(),
          member_name: response.getMemberName(),
          member_email: response.getMemberEmail(),
          member_phone_no: response.getMemberPhoneNo(),
          member_address: response.getMemberAddress(),
          book_name: response.getBookName(),
        });
      });
    });
  }

  async listAllBorrows(params: {
    page_number?: number;
    page_size?: number;
  }): Promise<{
    borrows: Array<{
      borrow_id: string;
      book_id: string;
      member_id: string;
      date_borrowed: string;
      member_name: string;
      member_email: string;
      member_phone_no: string;
      member_address: string;
      book_name: string;
    }>;
    total_count: number;
    page_number: number;
    page_size: number;
    total_pages: number;
  }> {
    return new Promise((resolve, reject) => {
      const req = new ListAllBorrowRequest();
      req.setPageSize(params.page_size || 10);
      req.setPageNumber(params.page_number || 1);

      this.client.listAllBorrow(req, {}, (err, response) => {
        if (err) {
          const appError = parseGrpcError(err, "listAllBorrow");
          logError(appError, params);
          reject(appError);
          return;
        }

        if (!response) {
          const appError = parseGrpcError(
            new Error("No response from server"),
            "listAllBorrow"
          );
          logError(appError, params);
          reject(appError);
          return;
        }

        const borrows = response.getBorrowsList().map((borrow) => ({
          borrow_id: borrow.getBorrowId(),
          book_id: borrow.getBookId(),
          member_id: borrow.getMemberId(),
          date_borrowed: borrow.getDateBorrowed(),
          member_name: borrow.getMemberName(),
          member_email: borrow.getMemberEmail(),
          member_phone_no: borrow.getMemberPhoneNo(),
          member_address: borrow.getMemberAddress(),
          book_name: borrow.getBookName(),
        }));

        resolve({
          borrows,
          total_count: response.getTotalCount(),
          page_number: response.getPageNumber(),
          page_size: response.getPageSize(),
          total_pages: response.getTotalPages(),
        });
      });
    });
  }
}

export const borrowReturnService = new BorrowReturnService();
