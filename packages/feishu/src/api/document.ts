import { apiClient } from './client';
import {
  CreateDocumentRequest,
  CreateDocumentResponse,
  GetDocumentRequest,
  GetDocumentResponse,
  ListDocumentsRequest,
  ListDocumentsResponse,
  UpdateDocumentRequest,
  UpdateDocumentResponse,
  DeleteDocumentRequest,
  DeleteDocumentResponse,
  GetDocumentContentRequest,
  GetDocumentContentResponse,
  UpdateDocumentContentRequest,
  UpdateDocumentContentResponse,
} from '../types/document';

export class DocumentApi {
  async createDocument(request: CreateDocumentRequest): Promise<CreateDocumentResponse> {
    return apiClient.post<CreateDocumentResponse>('/docx/v1/documents', request);
  }

  async getDocument(request: GetDocumentRequest): Promise<GetDocumentResponse> {
    return apiClient.get<GetDocumentResponse>(`/docx/v1/documents/${request.documentId}`);
  }

  async listDocuments(request: ListDocumentsRequest): Promise<ListDocumentsResponse> {
    const { folderToken, ...params } = request;
    const url = folderToken
      ? `/drive/v1/files?folder_token=${folderToken}`
      : '/drive/v1/files';
    return apiClient.get<ListDocumentsResponse>(url, { params });
  }

  async updateDocument(request: UpdateDocumentRequest): Promise<UpdateDocumentResponse> {
    const { documentId, ...data } = request;
    return apiClient.put<UpdateDocumentResponse>(`/docx/v1/documents/${documentId}`, data);
  }

  async deleteDocument(request: DeleteDocumentRequest): Promise<DeleteDocumentResponse> {
    return apiClient.delete<DeleteDocumentResponse>(`/docx/v1/documents/${request.documentId}`);
  }

  async getDocumentContent(request: GetDocumentContentRequest): Promise<GetDocumentContentResponse> {
    return apiClient.get<GetDocumentContentResponse>(`/docx/v1/documents/${request.documentId}/content`);
  }

  async updateDocumentContent(request: UpdateDocumentContentRequest): Promise<UpdateDocumentContentResponse> {
    const { documentId, ...data } = request;
    return apiClient.put<UpdateDocumentContentResponse>(
      `/docx/v1/documents/${documentId}/content`,
      data
    );
  }
}

export const documentApi = new DocumentApi();
