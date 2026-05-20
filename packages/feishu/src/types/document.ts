export interface CreateDocumentRequest {
  title: string;
  folderToken?: string;
}

export interface CreateDocumentResponse {
  document: {
    documentId: string;
    revisionId: number;
    title: string;
  };
}

export interface GetDocumentRequest {
  documentId: string;
}

export interface GetDocumentResponse {
  document: {
    documentId: string;
    revisionId: number;
    title: string;
  };
}

export interface ListDocumentsRequest {
  folderToken?: string;
  pageToken?: string;
  pageSize?: number;
}

export interface ListDocumentsResponse {
  items: GetDocumentResponse[];
  pageToken?: string;
  hasMore: boolean;
}

export interface UpdateDocumentRequest {
  documentId: string;
  title?: string;
}

export interface UpdateDocumentResponse {
  document: {
    documentId: string;
    revisionId: number;
    title: string;
  };
}

export interface DeleteDocumentRequest {
  documentId: string;
}

export interface DeleteDocumentResponse {
  documentId: string;
}

export interface GetDocumentContentRequest {
  documentId: string;
}

export interface GetDocumentContentResponse {
  content: string;
}

export interface UpdateDocumentContentRequest {
  documentId: string;
  content: string;
}

export interface UpdateDocumentContentResponse {
  documentId: string;
  revisionId: number;
}
