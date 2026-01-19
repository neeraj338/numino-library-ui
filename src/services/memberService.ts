import { LibraryMemberServiceClient } from "../generated/MemberServiceClientPb";
import * as member_pb from "../generated/member_pb";
import type {
  CreateLibraryMemberRequest,
  ListLibraryMembersRequest,
  ListLibraryMembersResponse,
  LibraryMember,
} from "../types/member";
import { parseGrpcError, ValidationError, logError } from "../utils/errors";
import { config } from "../config/env";

class MemberService {
  private client: LibraryMemberServiceClient;

  constructor() {
    this.client = new LibraryMemberServiceClient(
      config.grpcEndpoint,
      null,
      null
    );
  }

  async listMembers(
    request: ListLibraryMembersRequest
  ): Promise<ListLibraryMembersResponse> {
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

    return new Promise<ListLibraryMembersResponse>((resolve, reject) => {
      const req = new member_pb.ListLibraryMembersRequest();
      req.setPage(request.page);
      req.setPageSize(request.page_size);
      if (request.search_query) {
        req.setSearchQuery(request.search_query);
      }

      this.client.listLibraryMembers(req, {}, (err, response) => {
        if (err) {
          const appError = parseGrpcError(err, "listLibraryMembers");
          logError(appError, { request });
          reject(appError);
          return;
        }

        if (!response) {
          const appError = parseGrpcError(
            new Error("No response from server"),
            "listLibraryMembers"
          );
          logError(appError, { request });
          reject(appError);
          return;
        }

        const members: LibraryMember[] = response
          .getMembersList()
          .map((member) => ({
            id: member.getId(),
            name: member.getName(),
            email: member.getEmail(),
            phone_no: member.getPhoneNo(),
            address: member.getAddress(),
          }));

        resolve({
          members,
          total_count: response.getTotalCount(),
          page: response.getPage(),
          page_size: response.getPageSize(),
        });
      });
    });
  }

  async createMember(
    request: CreateLibraryMemberRequest
  ): Promise<LibraryMember> {
    // Validate input
    if (!request.name?.trim()) {
      throw new ValidationError("Name is required");
    }
    if (!request.email?.trim()) {
      throw new ValidationError("Email is required");
    }
    if (!request.phone_no?.trim()) {
      throw new ValidationError("Phone number is required");
    }
    if (!request.address?.trim()) {
      throw new ValidationError("Address is required");
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(request.email)) {
      throw new ValidationError("Invalid email format", {
        email: request.email,
      });
    }

    return new Promise((resolve, reject) => {
      const req = new member_pb.CreateLibraryMemberRequest();
      req.setName(request.name);
      req.setEmail(request.email);
      req.setPhoneNo(request.phone_no);
      req.setAddress(request.address);

      this.client.createLibraryMember(req, {}, (err, response) => {
        if (err) {
          const appError = parseGrpcError(err, "createLibraryMember");
          logError(appError, { request });
          reject(appError);
          return;
        }

        if (!response) {
          const appError = parseGrpcError(
            new Error("No response from server"),
            "createLibraryMember"
          );
          logError(appError, { request });
          reject(appError);
          return;
        }

        resolve({
          id: response.getId(),
          name: response.getName(),
          email: response.getEmail(),
          phone_no: response.getPhoneNo(),
          address: response.getAddress(),
        });
      });
    });
  }

  async updateMember(
    id: string,
    updates: Partial<Omit<CreateLibraryMemberRequest, "id">>
  ): Promise<LibraryMember> {
    // Validate input
    if (!id?.trim()) {
      throw new ValidationError("Member ID is required");
    }
    if (updates.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.email)) {
      throw new ValidationError("Invalid email format", {
        email: updates.email,
      });
    }

    return new Promise((resolve, reject) => {
      const req = new member_pb.UpdateLibraryMemberRequest();
      req.setId(id);
      if (updates.name !== undefined) req.setName(updates.name);
      if (updates.email !== undefined) req.setEmail(updates.email);
      if (updates.phone_no !== undefined) req.setPhoneNo(updates.phone_no);
      if (updates.address !== undefined) req.setAddress(updates.address);

      this.client.updateLibraryMember(req, {}, (err, response) => {
        if (err) {
          const appError = parseGrpcError(err, "updateLibraryMember");
          logError(appError, { id, updates });
          reject(appError);
          return;
        }

        if (!response) {
          const appError = parseGrpcError(
            new Error("No response from server"),
            "updateLibraryMember"
          );
          logError(appError, { id, updates });
          reject(appError);
          return;
        }

        resolve({
          id: response.getId(),
          name: response.getName(),
          email: response.getEmail(),
          phone_no: response.getPhoneNo(),
          address: response.getAddress(),
        });
      });
    });
  }

  async deleteMember(id: string): Promise<void> {
    // Validate input
    if (!id?.trim()) {
      throw new ValidationError("Member ID is required");
    }

    return new Promise((resolve, reject) => {
      const req = new member_pb.DeleteLibraryMemberRequest();
      req.setId(id);

      this.client.deleteLibraryMember(req, {}, (err) => {
        if (err) {
          const appError = parseGrpcError(err, "deleteLibraryMember");
          logError(appError, { id });
          reject(appError);
          return;
        }

        resolve();
      });
    });
  }

  async findMemberByPhoneNo(phoneNo: string): Promise<LibraryMember> {
    // Validate input
    if (!phoneNo?.trim()) {
      throw new ValidationError("Phone number is required");
    }

    return new Promise<LibraryMember>((resolve, reject) => {
      const req = new member_pb.FindLibraryMemberByPhoneNoRequest();
      req.setPhoneNo(phoneNo);

      this.client.findLibraryMemberByPhoneNo(req, {}, (err, response) => {
        if (err) {
          const appError = parseGrpcError(err, "findLibraryMemberByPhoneNo");
          logError(appError, { phoneNo });
          reject(appError);
          return;
        }

        if (!response) {
          const appError = parseGrpcError(
            new Error("No response from server"),
            "findLibraryMemberByPhoneNo"
          );
          logError(appError, { phoneNo });
          reject(appError);
          return;
        }

        resolve({
          id: response.getId(),
          name: response.getName(),
          email: response.getEmail(),
          phone_no: response.getPhoneNo(),
          address: response.getAddress(),
        });
      });
    });
  }
}

export const memberService = new MemberService();
