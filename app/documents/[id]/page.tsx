
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    useEditor,
    useEditorState,
    EditorContent,
} from "@tiptap/react";
import { editorExtensions } from "../../../src/lib/tiptap-extensions";
import { Table as TableIcon } from "lucide-react";

import {
    ArrowLeft,
    Bold,
    Italic,
    Underline as UnderlineIcon,
    Heading1,
    Heading2,
    List,
    ListOrdered,
    Save,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    getDocument,
    updateDocument,
    type DocumentItem,
} from "../../../src/services/document.service";

function DocumentEditor({
    document,
    onBack,
}: {
    document: DocumentItem;
    onBack: () => void;
}) {
    const [title, setTitle] = useState(document.title);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const isReadOnly = document.accessRole === "viewer";


    const editor = useEditor({
        extensions: editorExtensions,
        content: document.content,
        editable: !isReadOnly,
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class:
                    "prose prose-slate max-w-none min-h-[500px] px-8 py-6 focus:outline-none " +
                    "[&_h1]:text-3xl [&_h1]:font-bold [&_h1]:leading-tight " +
                    "[&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:leading-snug " +
                    "[&_img]:max-w-full [&_img]:h-auto [&_img]:my-4 " +
                    "[&_table]:w-full [&_table]:border-collapse [&_table]:my-4 " +
                    "[&_th]:border [&_th]:border-slate-300 [&_th]:bg-slate-100 [&_th]:p-2 " +
                    "[&_td]:border [&_td]:border-slate-300 [&_td]:p-2",
            },
        },
    });

    // Track active formatting states
    const editorState = useEditorState({
        editor,
        selector: ({ editor }) => ({
            bold: editor?.isActive("bold") ?? false,
            italic: editor?.isActive("italic") ?? false,
            underline: editor?.isActive("underline") ?? false,
            heading1:
                editor?.isActive("heading", { level: 1 }) ?? false,
            heading2:
                editor?.isActive("heading", { level: 2 }) ?? false,
            bulletList: editor?.isActive("bulletList") ?? false,
            orderedList: editor?.isActive("orderedList") ?? false,
        }),
    });

    async function handleSave() {
        if (!editor || saving) return;

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await updateDocument(
                document._id,
                title.trim() || "Untitled document",
                editor.getJSON()
            );

            setSuccess("All changes saved.");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to save document."
            );
        } finally {
            setSaving(false);
        }
    }

    if (!editor) {
        return (
            <div className="p-8 text-sm text-muted-foreground">
                Loading editor...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f8f9fa]">
            {/* Header */}
            <header className="sticky top-0 z-20 border-b bg-white">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
                    <div className="flex items-center gap-3">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={onBack}
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </Button>

                        <div>
                            <p className="text-sm font-medium">
                                Editing document
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Your document
                            </p>
                        </div>
                    </div>

                    <Button onClick={handleSave} disabled={isReadOnly || saving} aria-disabled={isReadOnly || saving}>
                        <Save className="mr-2 h-4 w-4" />
                        {saving ? "Saving..." : "Save"}
                    </Button>
                </div>
            </header>

            {/* Editor */}
            <main className="mx-auto max-w-4xl px-4 py-8">
                <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
                    {/* Document title */}
                    <div className="border-b px-8 py-5">
                        <Input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Untitled document"
                            className="h-auto border-0 px-0 text-2xl font-semibold shadow-none focus-visible:ring-0"
                        />
                    </div>

                    {/* Toolbar */}
                    <div className="flex flex-wrap items-center gap-1 border-b px-6 py-3">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                editor.chain().focus().toggleBold().run()
                            }
                            className={
                                editorState?.bold
                                    ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                                    : ""
                            }
                            aria-pressed={editorState?.bold}
                        >
                            <Bold className="h-4 w-4" />
                        </Button>

                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                editor.chain().focus().toggleItalic().run()
                            }
                            className={
                                editorState?.italic
                                    ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                                    : ""
                            }
                            aria-pressed={editorState?.italic}
                        >
                            <Italic className="h-4 w-4" />
                        </Button>

                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                editor.chain().focus().toggleUnderline().run()
                            }
                            className={
                                editorState?.underline
                                    ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                                    : ""
                            }
                            aria-pressed={editorState?.underline}
                        >
                            <UnderlineIcon className="h-4 w-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                editor
                                    .chain()
                                    .focus()
                                    .insertTable({
                                        rows: 3,
                                        cols: 3,
                                        withHeaderRow: true,
                                    })
                                    .run()
                            }
                            aria-label="Insert table"
                            title="Insert table"
                        >
                            <TableIcon className="h-4 w-4" />
                        </Button>

                        <div className="mx-2 h-6 w-px bg-border" />

                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                editor
                                    .chain()
                                    .focus()
                                    .toggleHeading({ level: 1 })
                                    .run()
                            }
                            className={
                                editorState?.heading1
                                    ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                                    : ""
                            }
                            aria-pressed={editorState?.heading1}
                        >
                            <Heading1 className="h-4 w-4" />
                        </Button>

                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                editor
                                    .chain()
                                    .focus()
                                    .toggleHeading({ level: 2 })
                                    .run()
                            }
                            className={
                                editorState?.heading2
                                    ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                                    : ""
                            }
                            aria-pressed={editorState?.heading2}
                        >
                            <Heading2 className="h-4 w-4" />
                        </Button>

                        <div className="mx-2 h-6 w-px bg-border" />

                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                editor
                                    .chain()
                                    .focus()
                                    .toggleBulletList()
                                    .run()
                            }
                            className={
                                editorState?.bulletList
                                    ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                                    : ""
                            }
                            aria-pressed={editorState?.bulletList}
                        >
                            <List className="h-4 w-4" />
                        </Button>

                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                editor
                                    .chain()
                                    .focus()
                                    .toggleOrderedList()
                                    .run()
                            }
                            className={
                                editorState?.orderedList
                                    ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                                    : ""
                            }
                            aria-pressed={editorState?.orderedList}
                        >
                            <ListOrdered className="h-4 w-4" />
                        </Button>
                    </div>

                    <EditorContent editor={editor} />
                </div>

                {error && (
                    <p className="mt-4 text-sm text-destructive">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="mt-4 text-sm text-green-600">
                        {success}
                    </p>
                )}
            </main>
        </div>
    );
}

export default function EditDocumentPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;

    const [document, setDocument] = useState<DocumentItem | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadDocument() {
            try {
                setLoading(true);
                setError("");

                const response = await getDocument(id);
                setDocument(response.data);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load document."
                );
            } finally {
                setLoading(false);
            }
        }

        if (id) loadDocument();
    }, [id]);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
                Loading document...
            </div>
        );
    }

    if (error || !document) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-4">
                <p className="text-sm text-destructive">
                    {error || "Document not found."}
                </p>

                <Button
                    variant="outline"
                    onClick={() => router.push("/")}
                >
                    Back to documents
                </Button>
            </div>
        );
    }

    return (
        <DocumentEditor
            document={document}
            onBack={() => router.push("/")}
        />
    );
}
