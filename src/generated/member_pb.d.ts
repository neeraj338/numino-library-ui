import * as jspb from 'google-protobuf'



export class LibraryMember extends jspb.Message {
  getId(): string;
  setId(value: string): LibraryMember;

  getName(): string;
  setName(value: string): LibraryMember;

  getEmail(): string;
  setEmail(value: string): LibraryMember;

  getPhoneNo(): string;
  setPhoneNo(value: string): LibraryMember;

  getAddress(): string;
  setAddress(value: string): LibraryMember;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): LibraryMember.AsObject;
  static toObject(includeInstance: boolean, msg: LibraryMember): LibraryMember.AsObject;
  static serializeBinaryToWriter(message: LibraryMember, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): LibraryMember;
  static deserializeBinaryFromReader(message: LibraryMember, reader: jspb.BinaryReader): LibraryMember;
}

export namespace LibraryMember {
  export type AsObject = {
    id: string,
    name: string,
    email: string,
    phoneNo: string,
    address: string,
  }
}

export class CreateLibraryMemberRequest extends jspb.Message {
  getName(): string;
  setName(value: string): CreateLibraryMemberRequest;

  getEmail(): string;
  setEmail(value: string): CreateLibraryMemberRequest;

  getPhoneNo(): string;
  setPhoneNo(value: string): CreateLibraryMemberRequest;

  getAddress(): string;
  setAddress(value: string): CreateLibraryMemberRequest;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): CreateLibraryMemberRequest.AsObject;
  static toObject(includeInstance: boolean, msg: CreateLibraryMemberRequest): CreateLibraryMemberRequest.AsObject;
  static serializeBinaryToWriter(message: CreateLibraryMemberRequest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): CreateLibraryMemberRequest;
  static deserializeBinaryFromReader(message: CreateLibraryMemberRequest, reader: jspb.BinaryReader): CreateLibraryMemberRequest;
}

export namespace CreateLibraryMemberRequest {
  export type AsObject = {
    name: string,
    email: string,
    phoneNo: string,
    address: string,
  }
}

export class GetLibraryMemberRequest extends jspb.Message {
  getId(): string;
  setId(value: string): GetLibraryMemberRequest;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): GetLibraryMemberRequest.AsObject;
  static toObject(includeInstance: boolean, msg: GetLibraryMemberRequest): GetLibraryMemberRequest.AsObject;
  static serializeBinaryToWriter(message: GetLibraryMemberRequest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): GetLibraryMemberRequest;
  static deserializeBinaryFromReader(message: GetLibraryMemberRequest, reader: jspb.BinaryReader): GetLibraryMemberRequest;
}

export namespace GetLibraryMemberRequest {
  export type AsObject = {
    id: string,
  }
}

export class UpdateLibraryMemberRequest extends jspb.Message {
  getId(): string;
  setId(value: string): UpdateLibraryMemberRequest;

  getName(): string;
  setName(value: string): UpdateLibraryMemberRequest;

  getEmail(): string;
  setEmail(value: string): UpdateLibraryMemberRequest;

  getPhoneNo(): string;
  setPhoneNo(value: string): UpdateLibraryMemberRequest;

  getAddress(): string;
  setAddress(value: string): UpdateLibraryMemberRequest;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): UpdateLibraryMemberRequest.AsObject;
  static toObject(includeInstance: boolean, msg: UpdateLibraryMemberRequest): UpdateLibraryMemberRequest.AsObject;
  static serializeBinaryToWriter(message: UpdateLibraryMemberRequest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): UpdateLibraryMemberRequest;
  static deserializeBinaryFromReader(message: UpdateLibraryMemberRequest, reader: jspb.BinaryReader): UpdateLibraryMemberRequest;
}

export namespace UpdateLibraryMemberRequest {
  export type AsObject = {
    id: string,
    name: string,
    email: string,
    phoneNo: string,
    address: string,
  }
}

export class DeleteLibraryMemberRequest extends jspb.Message {
  getId(): string;
  setId(value: string): DeleteLibraryMemberRequest;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): DeleteLibraryMemberRequest.AsObject;
  static toObject(includeInstance: boolean, msg: DeleteLibraryMemberRequest): DeleteLibraryMemberRequest.AsObject;
  static serializeBinaryToWriter(message: DeleteLibraryMemberRequest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): DeleteLibraryMemberRequest;
  static deserializeBinaryFromReader(message: DeleteLibraryMemberRequest, reader: jspb.BinaryReader): DeleteLibraryMemberRequest;
}

export namespace DeleteLibraryMemberRequest {
  export type AsObject = {
    id: string,
  }
}

export class FindLibraryMemberByPhoneNoRequest extends jspb.Message {
  getPhoneNo(): string;
  setPhoneNo(value: string): FindLibraryMemberByPhoneNoRequest;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): FindLibraryMemberByPhoneNoRequest.AsObject;
  static toObject(includeInstance: boolean, msg: FindLibraryMemberByPhoneNoRequest): FindLibraryMemberByPhoneNoRequest.AsObject;
  static serializeBinaryToWriter(message: FindLibraryMemberByPhoneNoRequest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): FindLibraryMemberByPhoneNoRequest;
  static deserializeBinaryFromReader(message: FindLibraryMemberByPhoneNoRequest, reader: jspb.BinaryReader): FindLibraryMemberByPhoneNoRequest;
}

export namespace FindLibraryMemberByPhoneNoRequest {
  export type AsObject = {
    phoneNo: string,
  }
}

export class ListLibraryMembersRequest extends jspb.Message {
  getPage(): number;
  setPage(value: number): ListLibraryMembersRequest;

  getPageSize(): number;
  setPageSize(value: number): ListLibraryMembersRequest;

  getSearchQuery(): string;
  setSearchQuery(value: string): ListLibraryMembersRequest;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ListLibraryMembersRequest.AsObject;
  static toObject(includeInstance: boolean, msg: ListLibraryMembersRequest): ListLibraryMembersRequest.AsObject;
  static serializeBinaryToWriter(message: ListLibraryMembersRequest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ListLibraryMembersRequest;
  static deserializeBinaryFromReader(message: ListLibraryMembersRequest, reader: jspb.BinaryReader): ListLibraryMembersRequest;
}

export namespace ListLibraryMembersRequest {
  export type AsObject = {
    page: number,
    pageSize: number,
    searchQuery: string,
  }
}

export class ListLibraryMembersResponse extends jspb.Message {
  getMembersList(): Array<LibraryMember>;
  setMembersList(value: Array<LibraryMember>): ListLibraryMembersResponse;
  clearMembersList(): ListLibraryMembersResponse;
  addMembers(value?: LibraryMember, index?: number): LibraryMember;

  getTotalCount(): number;
  setTotalCount(value: number): ListLibraryMembersResponse;

  getPage(): number;
  setPage(value: number): ListLibraryMembersResponse;

  getPageSize(): number;
  setPageSize(value: number): ListLibraryMembersResponse;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ListLibraryMembersResponse.AsObject;
  static toObject(includeInstance: boolean, msg: ListLibraryMembersResponse): ListLibraryMembersResponse.AsObject;
  static serializeBinaryToWriter(message: ListLibraryMembersResponse, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ListLibraryMembersResponse;
  static deserializeBinaryFromReader(message: ListLibraryMembersResponse, reader: jspb.BinaryReader): ListLibraryMembersResponse;
}

export namespace ListLibraryMembersResponse {
  export type AsObject = {
    membersList: Array<LibraryMember.AsObject>,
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

