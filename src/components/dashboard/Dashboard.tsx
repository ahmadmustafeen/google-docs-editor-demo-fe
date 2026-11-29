
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
    FileText,
    FilePlus2,
    Search,
    MoreVertical,
    Trash2,
    LogOut,
    Upload,
    Loader2,
    Clock3,
    RefreshCw,
    Share2,
    Bell,
    Check,
    X,
    Inbox,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Card,
    CardContent,
} from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

import {
    deleteDocument,
    getDocuments,
    uploadDocument,
    getMyInvitations,
    acceptInvitation,
    declineInvitation,
    type DocumentInvitation,
    inviteUser,
    type DocumentItem,
} from "../../services/document.service";

interface StoredUser {
    id: string;
    name?: string;
    email?: string;
}

function formatDate(date: string) {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Recently";
    }

    return new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric",
        year:
            parsedDate.getFullYear() !== new Date().getFullYear()
                ? "numeric"
                : undefined,
    }).format(parsedDate);
}

function getInitials(name?: string, email?: string) {
    const value = name || email || "User";

    return value
        .split(/[\s@.]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("");
}

export default function Dashboard() {
    const router = useRouter();

    const [documents, setDocuments] = useState<DocumentItem[]>([]);
    const [search, setSearch] = useState("");
    const [user, setUser] = useState<StoredUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [error, setError] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [shareDialogOpen, setShareDialogOpen] = useState(false);
    const [sharingDocument, setSharingDocument] = useState<{
        id: string;
        title: string;
    } | null>(null);


    const [inviteEmail, setInviteEmail] = useState("");
    const [inviteRole, setInviteRole] =
        useState<"editor" | "viewer">("editor");

    const [inviting, setInviting] = useState(false);
    const [shareError, setShareError] = useState("");
    const [shareSuccess, setShareSuccess] = useState("");
    const [invitations, setInvitations] = useState<DocumentInvitation[]>([]);
    const [invitationsOpen, setInvitationsOpen] = useState(false);
    const [invitationsLoading, setInvitationsLoading] = useState(false);
    const [invitationActionId, setInvitationActionId] = useState<string | null>(null);
    const [invitationError, setInvitationError] = useState("");

    async function loadDocuments() {
        try {
            setError("");
            const response = await getDocuments();
            setDocuments(response.data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load your documents."
            );
        } finally {
            setLoading(false);
        }
    }



    const filteredDocuments = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return documents;

        return documents.filter((document) =>
            document.title.toLowerCase().includes(query)
        );
    }, [documents, search]);

    async function handleCreateDocument() {
        router.push("/create");
    }

    async function handleDeleteDocument(id: string) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this document?"
        );

        if (!confirmed) return;

        try {
            setDeletingId(id);
            await deleteDocument(id);

            setDocuments((current) =>
                current.filter((document) => document._id !== id)
            );
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to delete document."
            );
        } finally {
            setDeletingId(null);
        }
    }

    async function handleUploadDocument(
        event: ChangeEvent<HTMLInputElement>
    ) {
        const file = event.target.files?.[0];

        if (!file) return;

        // Allow only supported file types
        const allowedExtensions = [".pdf", ".docx", ".txt"];
        const extension = file.name
            .toLowerCase()
            .slice(file.name.lastIndexOf("."));

        if (!allowedExtensions.includes(extension)) {
            setError("Only PDF, DOCX, and TXT files are supported.");
            event.target.value = "";
            return;
        }

        // Maximum file size: 10 MB
        if (file.size > 10 * 1024 * 1024) {
            setError("File size must not exceed 10 MB.");
            event.target.value = "";
            return;
        }

        try {
            setUploading(true);
            setError("");

            const response = await uploadDocument(file);

            // Open the newly created document
            router.push(`/documents/${response.data._id}`);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to upload document."
            );
        } finally {
            setUploading(false);
            event.target.value = "";
        }
    }

    function openShareDialog(
        documentId: string,
        documentTitle: string
    ) {
        setSharingDocument({
            id: documentId,
            title: documentTitle,
        });

        setInviteEmail("");
        setInviteRole("editor");
        setShareError("");
        setShareSuccess("");
        setShareDialogOpen(true);
    }

    async function handleSendInvitation(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (!sharingDocument) return;

        const email = inviteEmail.trim().toLowerCase();

        if (!email) {
            setShareError("Please enter an email address.");
            return;
        }

        try {
            setInviting(true);
            setShareError("");

            const response = await inviteUser(
                sharingDocument.id,
                email,
                inviteRole
            );

            setShareDialogOpen(false);
            setShareSuccess(
                `Invitation sent to ${email} successfully.`
            );

            setInviteEmail("");
            setInviteRole("editor");

            // Clear the success message after a short delay
            window.setTimeout(() => {
                setShareSuccess("");
            }, 5000);
        } catch (err) {
            setShareError(
                err instanceof Error
                    ? err.message
                    : "Unable to send invitation."
            );
        } finally {
            setInviting(false);
        }
    }


    async function loadInvitations() {
        try {
            setInvitationsLoading(true);
            setInvitationError("");

            const response = await getMyInvitations();
            setInvitations(response.data);
        } catch (err) {
            setInvitationError(
                err instanceof Error
                    ? err.message
                    : "Unable to load invitations."
            );
        } finally {
            setInvitationsLoading(false);
        }
    }

    async function handleAcceptInvitation(invitationId: string) {
        try {
            setInvitationActionId(invitationId);
            setInvitationError("");

            await acceptInvitation(invitationId);

            setInvitations((current) =>
                current.filter((item) => item._id !== invitationId)
            );

            await loadDocuments();
        } catch (err) {
            setInvitationError(
                err instanceof Error
                    ? err.message
                    : "Unable to accept invitation."
            );
        } finally {
            setInvitationActionId(null);
        }
    }

    async function handleDeclineInvitation(invitationId: string) {
        try {
            setInvitationActionId(invitationId);
            setInvitationError("");

            await declineInvitation(invitationId);

            setInvitations((current) =>
                current.filter((item) => item._id !== invitationId)
            );
        } catch (err) {
            setInvitationError(
                err instanceof Error
                    ? err.message
                    : "Unable to decline invitation."
            );
        } finally {
            setInvitationActionId(null);
        }
    }

    function handleLogout() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.replace("/login");
    }


    useEffect(() => {
        const token = localStorage.getItem("token");
        void loadInvitations();

        if (!token) {
            router.replace("/login");
            return;
        }

        const storedUser = localStorage.getItem("user");
        console.log("Stored user:", storedUser); // Debugging line

        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch {
                localStorage.removeItem("user");
            }
        }

        void loadDocuments();
    }, [router]);
    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <header className="sticky top-0 z-20 border-b bg-white">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
                    <div className="flex items-center gap-2.5">
                        <div className="flex size-9 items-center justify-center rounded-lg bg-blue-600 text-white">
                            <FileText className="size-5" />
                        </div>
                        <span className="text-lg font-semibold tracking-tight text-slate-900">
                            Docs
                        </span>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button
                            type="button"
                            variant="ghost"
                            className="relative size-10"
                            aria-label="View invitations"
                            onClick={() => {
                                setInvitationsOpen(true);
                                void loadInvitations();
                            }}
                        >
                            <Bell className="size-5" />

                            {invitations.length > 0 && (
                                <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-blue-600 text-[10px] font-semibold text-white">
                                    {invitations.length > 9 ? "9+" : invitations.length}
                                </span>
                            )}
                        </Button>
                        <span className="hidden text-sm text-slate-600 sm:block">
                            {user?.name || user?.email || "My workspace"}
                        </span>

                        <DropdownMenu>
                            <DropdownMenuTrigger>
                                <Button
                                    variant="ghost"
                                    className="size-10 rounded-full p-0"
                                    aria-label="Open account menu"
                                >
                                    <Avatar className="size-9">
                                        <AvatarFallback className="bg-blue-100 text-sm font-medium text-blue-700">
                                            {getInitials(user?.name, user?.email)}
                                        </AvatarFallback>
                                    </Avatar>
                                </Button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={handleLogout}>
                                    <LogOut className="mr-2 size-4" />
                                    Sign out
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
                {/* Page heading */}
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                            My documents
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Create, manage, and access all your documents.
                        </p>
                    </div>


                    <div className="flex flex-col gap-2 sm:flex-row">
                        {/* Hidden file input */}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".pdf,.docx,.txt"
                            className="hidden"
                            onChange={handleUploadDocument}
                        />

                        {/* Upload button */}
                        <Button
                            variant="outline"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                            className="h-10 gap-2"
                        >
                            {uploading ? (
                                <Loader2 className="size-4 animate-spin" />
                            ) : (
                                <Upload className="size-4" />
                            )}

                            {uploading ? "Uploading..." : "Upload file"}
                        </Button>

                        {/* New document button */}
                        <Button
                            onClick={handleCreateDocument}
                            disabled={creating || uploading}
                            className="h-10 gap-2 bg-blue-600 hover:bg-blue-700"
                        >
                            <FilePlus2 className="size-4" />
                            New document
                        </Button>
                    </div>

                </div>

                {/* Create new document */}
                <section className="mt-9">
                    <h2 className="mb-4 text-sm font-medium text-slate-700">
                        Start a new document
                    </h2>

                    <button
                        type="button"
                        onClick={handleCreateDocument}
                        disabled={creating}
                        className="group flex w-44 flex-col text-left"
                    >
                        <div className="flex h-48 w-44 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 transition group-hover:border-blue-500 group-hover:shadow-md">
                            <div className="flex size-14 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm transition group-hover:scale-105">
                                {creating ? (
                                    <Loader2 className="size-7 animate-spin" />
                                ) : (
                                    <FilePlus2 className="size-7" />
                                )}
                            </div>
                        </div>
                        <span className="mt-3 text-sm font-medium text-slate-800">
                            Blank document
                        </span>
                    </button>
                </section>

                <Separator className="my-9" />

                {/* Document list heading */}
                <section>
                    <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-base font-semibold text-slate-900">
                                Recent documents
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                {documents.length}{" "}
                                {documents.length === 1 ? "document" : "documents"}
                            </p>
                        </div>

                        <div className="relative w-full sm:max-w-xs">
                            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                            <Input
                                placeholder="Search documents"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                className="h-10 pl-9"
                            />
                        </div>
                    </div>
                    {shareSuccess && (
                        <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                            {shareSuccess}
                        </div>
                    )}

                    {/* Error state */}
                    {error && (
                        <div className="mb-5 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            <span>{error}</span>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => void loadDocuments()}
                                className="gap-2 text-red-700 hover:text-red-800"
                            >
                                <RefreshCw className="size-3.5" />
                                Retry
                            </Button>
                        </div>
                    )}

                    {/* Loading state */}
                    {loading ? (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {Array.from({ length: 6 }).map((_, index) => (
                                <Card key={index}>
                                    <CardContent className="space-y-4 p-5">
                                        <Skeleton className="h-5 w-2/3" />
                                        <Skeleton className="h-4 w-1/2" />
                                        <Skeleton className="h-20 w-full" />
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : filteredDocuments.length === 0 ? (
                        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 px-5 text-center">
                            <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-slate-100">
                                <FileText className="size-6 text-slate-500" />
                            </div>

                            <h3 className="font-medium text-slate-900">
                                {search ? "No documents found" : "No documents yet"}
                            </h3>

                            <p className="mt-1 max-w-sm text-sm text-slate-500">
                                {search
                                    ? "Try searching with a different document title."
                                    : "Your documents will appear here. Create your first document to get started."}
                            </p>

                            {!search && (
                                <Button
                                    onClick={handleCreateDocument}
                                    disabled={creating}
                                    className="mt-5 gap-2"
                                >
                                    <FilePlus2 className="size-4" />
                                    Create document
                                </Button>
                            )}
                        </div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {filteredDocuments.map((document) => (
                                <Card
                                    key={document._id}
                                    className="group cursor-pointer overflow-hidden transition hover:border-blue-300 hover:shadow-md"
                                    onClick={() =>
                                        router.push(`/documents/${document._id}`)
                                    }
                                >
                                    <CardContent className="p-0">
                                        <div className="flex h-36 items-center justify-center border-b bg-slate-50 p-5">
                                            <div className="flex h-full w-full max-w-48 flex-col gap-2 overflow-hidden rounded-md border bg-white p-4 shadow-sm">
                                                <div className="h-2 w-2/3 rounded bg-slate-200" />
                                                <div className="h-1.5 w-full rounded bg-slate-100" />
                                                <div className="h-1.5 w-5/6 rounded bg-slate-100" />
                                                <div className="h-1.5 w-full rounded bg-slate-100" />
                                                <div className="mt-2 h-1.5 w-2/3 rounded bg-slate-100" />
                                                <div className="h-1.5 w-4/5 rounded bg-slate-100" />
                                            </div>
                                        </div>

                                        <div className="flex items-start justify-between gap-3 p-4">
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <FileText className="size-4 shrink-0 text-blue-600" />
                                                    <h3 className="truncate text-sm font-medium text-slate-900">
                                                        {document.title}
                                                    </h3>
                                                </div>

                                                <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                                                    <Clock3 className="size-3.5" />
                                                    Edited {formatDate(document.updatedAt)}
                                                </div>
                                            </div>

                                            <div onClick={(event) => event.stopPropagation()}>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-8 shrink-0 text-slate-500"
                                                            aria-label={`Actions for ${document.title}`}
                                                        >
                                                            <MoreVertical className="size-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>

                                                    <DropdownMenuContent align="end">
                                                        {document.owner === user?.id && (
                                                            <DropdownMenuItem
                                                                onClick={() =>
                                                                    openShareDialog(document._id, document.title)
                                                                }
                                                            >
                                                                <Share2 className="mr-2 size-4" />
                                                                Share
                                                            </DropdownMenuItem>)}

                                                        <DropdownMenuItem
                                                            className="text-red-600 focus:text-red-600"
                                                            disabled={deletingId === document._id}
                                                            onClick={() =>
                                                                void handleDeleteDocument(document._id)
                                                            }
                                                        >
                                                            {deletingId === document._id ? (
                                                                <Loader2 className="mr-2 size-4 animate-spin" />
                                                            ) : (
                                                                <Trash2 className="mr-2 size-4" />
                                                            )}
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </section>
            </main>
            {invitationsOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                    onClick={() => {
                        if (!invitationActionId) setInvitationsOpen(false);
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="invitations-title"
                        className="w-full max-w-lg overflow-hidden rounded-xl border bg-white shadow-xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b px-6 py-5">
                            <div>
                                <h2
                                    id="invitations-title"
                                    className="text-lg font-semibold text-slate-900"
                                >
                                    Invitations
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Documents people have shared with you.
                                </p>
                            </div>

                            <Button
                                variant="ghost"
                                size="icon"
                                disabled={!!invitationActionId}
                                onClick={() => setInvitationsOpen(false)}
                                aria-label="Close invitations"
                            >
                                <X className="size-4" />
                            </Button>
                        </div>

                        <div className="max-h-[65vh] space-y-3 overflow-y-auto p-6">
                            {invitationError && (
                                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                                    {invitationError}
                                </div>
                            )}

                            {invitationsLoading ? (
                                <div className="flex items-center justify-center py-12 text-sm text-slate-500">
                                    <Loader2 className="mr-2 size-5 animate-spin" />
                                    Loading invitations...
                                </div>
                            ) : invitations.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-slate-100">
                                        <Inbox className="size-6 text-slate-500" />
                                    </div>

                                    <h3 className="font-medium text-slate-900">
                                        No pending invitations
                                    </h3>

                                    <p className="mt-1 text-sm text-slate-500">
                                        When someone shares a document with you, it will appear here.
                                    </p>
                                </div>
                            ) : (
                                invitations.map((invitation) => (
                                    <div
                                        key={invitation._id}
                                        className="rounded-lg border border-slate-200 p-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <h3 className="truncate font-medium text-slate-900">
                                                    {invitation.document.title}
                                                </h3>

                                                <p className="mt-1 text-sm text-slate-500">
                                                    Invited by{" "}
                                                    <span className="font-medium text-slate-700">
                                                        {invitation.invitedBy.name ||
                                                            invitation.invitedBy.email}
                                                    </span>
                                                </p>

                                                <p className="mt-1 text-xs text-slate-400">
                                                    {invitation.invitedBy.email}
                                                </p>
                                            </div>

                                            <span
                                                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${invitation.role === "editor"
                                                    ? "bg-blue-50 text-blue-700"
                                                    : "bg-slate-100 text-slate-700"
                                                    }`}
                                            >
                                                {invitation.role === "editor"
                                                    ? "Editor"
                                                    : "Viewer"}
                                            </span>
                                        </div>

                                        <div className="mt-4 flex justify-end gap-2">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                disabled={!!invitationActionId}
                                                onClick={() =>
                                                    void handleDeclineInvitation(invitation._id)
                                                }
                                            >
                                                {invitationActionId === invitation._id ? (
                                                    <Loader2 className="mr-2 size-4 animate-spin" />
                                                ) : (
                                                    <X className="mr-2 size-4" />
                                                )}
                                                Decline
                                            </Button>

                                            <Button
                                                type="button"
                                                size="sm"
                                                disabled={!!invitationActionId}
                                                onClick={() =>
                                                    void handleAcceptInvitation(invitation._id)
                                                }
                                                className="bg-blue-600 hover:bg-blue-700"
                                            >
                                                {invitationActionId === invitation._id ? (
                                                    <Loader2 className="mr-2 size-4 animate-spin" />
                                                ) : (
                                                    <Check className="mr-2 size-4" />
                                                )}
                                                Accept
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
            {shareDialogOpen && sharingDocument && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                    onClick={() => {
                        if (!inviting) setShareDialogOpen(false);
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="share-dialog-title"
                        className="w-full max-w-md rounded-xl border bg-white p-6 shadow-xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mb-5">
                            <h2
                                id="share-dialog-title"
                                className="text-lg font-semibold text-slate-900"
                            >
                                Share document
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Invite someone to collaborate on{" "}
                                <span className="font-medium text-slate-700">
                                    {sharingDocument.title}
                                </span>
                            </p>
                        </div>

                        <form onSubmit={handleSendInvitation}>
                            <div className="space-y-4">
                                <div>
                                    <label
                                        htmlFor="invite-email"
                                        className="mb-2 block text-sm font-medium text-slate-700"
                                    >
                                        Email address
                                    </label>

                                    <Input
                                        id="invite-email"
                                        type="email"
                                        placeholder="name@example.com"
                                        value={inviteEmail}
                                        onChange={(event) =>
                                            setInviteEmail(event.target.value)
                                        }
                                        required
                                        disabled={inviting}
                                        className="h-10"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="invite-role"
                                        className="mb-2 block text-sm font-medium text-slate-700"
                                    >
                                        Access level
                                    </label>

                                    <select
                                        id="invite-role"
                                        value={inviteRole}
                                        onChange={(event) =>
                                            setInviteRole(
                                                event.target.value as "editor" | "viewer"
                                            )
                                        }
                                        disabled={inviting}
                                        className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="editor">
                                            Editor — Can edit document
                                        </option>
                                        <option value="viewer">
                                            Viewer — Can only view
                                        </option>
                                    </select>
                                </div>

                                {shareError && (
                                    <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                                        {shareError}
                                    </div>
                                )}
                            </div>

                            <div className="mt-6 flex justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={inviting}
                                    onClick={() =>
                                        setShareDialogOpen(false)
                                    }
                                >
                                    Cancel
                                </Button>

                                <Button
                                    type="submit"
                                    disabled={
                                        inviting ||
                                        !inviteEmail.trim()
                                    }
                                    className="gap-2 bg-blue-600 hover:bg-blue-700"
                                >
                                    {inviting && (
                                        <Loader2 className="size-4 animate-spin" />
                                    )}
                                    {inviting
                                        ? "Sending..."
                                        : "Send invitation"}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}