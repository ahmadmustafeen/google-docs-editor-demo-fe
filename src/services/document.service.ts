
import { apiRequest } from "@/lib/api";

export interface DocumentItem {
    _id: string;
    title: string;
    content: Record<string, unknown>;
    owner: string;
    createdAt: string;
    updatedAt: string;
    accessRole: DocumentAccessRole;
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



export type DocumentAccessRole = "admin" | "editor" | "viewer";


export interface InvitationResponse {
    success: boolean;
    message: string;
    data: {
        _id: string;
        document: string;
        invitedUser: string;
        email: string;
        role: DocumentAccessRole;
        status: "pending" | "accepted" | "declined";
    };
}

export async function inviteUser(
    documentId: string,
    email: string,
    role: DocumentAccessRole
): Promise<InvitationResponse> {
    return apiRequest<InvitationResponse>(
        `/documents/${documentId}/invitations`,
        {
            method: "POST",
            body: JSON.stringify({ email, role }),
        }
    );
}


export interface DocumentInvitation {
    _id: string;
    email: string;
    role: "editor" | "viewer";
    status: "pending" | "accepted" | "declined";
    document: {
        _id: string;
        title: string;
    };
    invitedBy: {
        name: string;
        email: string;
    };
    createdAt: string;
}

interface InvitationsListResponse {
    success: boolean;
    data: DocumentInvitation[];
}

export async function getMyInvitations() {
    return apiRequest<InvitationsListResponse>("/invitations");
}

export async function acceptInvitation(invitationId: string) {
    return apiRequest(
        `/invitations/${invitationId}/accept`,
        { method: "POST" }
    );
}

export async function declineInvitation(invitationId: string) {
    return apiRequest(
        `/invitations/${invitationId}/decline`,
        { method: "POST" }
    );
}
