
import { apiRequest } from "@/lib/api";

export interface DocumentItem {
    _id: string;
    title: string;
    content: Record<string, unknown>;
    owner: string;
    createdAt: string;
    updatedAt: string;
}

interface DocumentsResponse {
    success: boolean;
    data: DocumentItem[];
}

interface DocumentResponse {
    success: boolean;
    message: string;
    data: DocumentItem;
}

interface DeleteResponse {
    success: boolean;
    message: string;
}

export async function getDocuments() {
    return apiRequest<DocumentsResponse>("/documents");
}

export async function createDocument(
    title = "Untitled document",
    content?: Record<string, unknown>
) {
    return apiRequest<DocumentResponse>("/documents", {
        method: "POST",
        body: JSON.stringify({
            title,
            content,
        }),
    });
}

export async function uploadDocument(file: File) {
    const formData = new FormData();
    formData.append("file", file);

    return apiRequest<DocumentResponse>("/documents/upload", {
        method: "POST",
        body: formData,
    });
}

export async function deleteDocument(id: string) {
    return apiRequest<DeleteResponse>(`/documents/${id}`, {
        method: "DELETE",
    });
}

export async function getDocument(id: string) {
    return apiRequest<DocumentResponse>(`/documents/${id}`);
}

export async function updateDocument(
    id: string,
    title: string,
    content: unknown
) {
    return apiRequest<DocumentResponse>(`/documents/${id}`, {
        method: "PUT",
        body: JSON.stringify({ title, content }),
    });
}
