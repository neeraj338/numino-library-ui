// TypeScript type definitions based on proto files
// These will be replaced by generated types once you run proto:generate

export interface LibraryMember {
  id: string;
  name: string;
  email: string;
  phone_no: string;
  address: string;
}

export interface CreateLibraryMemberRequest {
  name: string;
  email: string;
  phone_no: string;
  address: string;
}

export interface UpdateLibraryMemberRequest {
  id: string;
  name?: string;
  email?: string;
  phone_no?: string;
  address?: string;
}

export interface ListLibraryMembersRequest {
  page: number;
  page_size: number;
  search_query?: string;
}

export interface ListLibraryMembersResponse {
  members: LibraryMember[];
  total_count: number;
  page: number;
  page_size: number;
}
