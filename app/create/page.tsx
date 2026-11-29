
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useEditor, useEditorState, EditorContent } from "@tiptap/react";
import { editorExtensions } from "../../src/lib/tiptap-extensions";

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
    Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createDocument } from "../../src/services/document.service";
import { Table as TableIcon } from "lucide-react";

export default function CreateDocumentPage() {
    const router = useRouter();

    const [title, setTitle] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const editor = useEditor({
        extensions: editorExtensions,
        content: {
            type: "doc",
            content: [{ type: "paragraph" }],
        },
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class:
                    "prose prose-slate max-w-none min-h-[500px] px-8 py-6 focus:outline-none [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:leading-tight [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:leading-snug",
            },
        },
    });

    // Keep toolbar buttons synchronized with the current selection.
    const editorState = useEditorState({
        editor,
        selector: ({ editor }) => ({
            bold: editor?.isActive("bold") ?? false,
            italic: editor?.isActive("italic") ?? false,
            underline: editor?.isActive("underline") ?? false,
            heading1: editor?.isActive("heading", { level: 1 }) ?? false,
            heading2: editor?.isActive("heading", { level: 2 }) ?? false,
            bulletList: editor?.isActive("bulletList") ?? false,
            orderedList: editor?.isActive("orderedList") ?? false,
        }),
    });

    async function handleSave() {
        if (!editor || saving) return;

        try {
            setSaving(true);
            setError("");

            await createDocument(
                title.trim() || "Untitled document",
                editor.getJSON()
            );

            router.push("/");
            router.refresh();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to save document."
            );
        } finally {
            setSaving(false);
        }
    }

    if (!editor) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <Loader2 className="size-6 animate-spin text-slate-400" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <header className="sticky top-0 z-20 border-b bg-white">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
                    <div className="flex items-center gap-3">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => router.push("/")}
                            aria-label="Back to documents"
                        >
                            <ArrowLeft className="size-5" />
                        </Button>

                        <div>
                            <p className="text-sm font-semibold text-slate-900">
                                New document
                            </p>
                            <p className="text-xs text-slate-500">
                                Unsaved document
                            </p>
                        </div>
                    </div>

                    <Button
                        onClick={handleSave}
                        disabled={saving}
                        className="gap-2 bg-blue-600 hover:bg-blue-700"
                    >
                        {saving ? (
                            <Loader2 className="size-4 animate-spin" />
                        ) : (
                            <Save className="size-4" />
                        )}
                        {saving ? "Saving..." : "Save"}
                    </Button>
                </div>
            </header>

            <main className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
                <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
                    {/* Document title */}
                    <div className="border-b px-8 py-6">
                        <Input
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            placeholder="Untitled document"
                            maxLength={200}
                            className="h-auto border-0 px-0 text-2xl font-semibold shadow-none focus-visible:ring-0 placeholder:text-slate-300"
                        />
                    </div>

                    {/* Toolbar */}
                    <div className="sticky top-16 z-10 flex flex-wrap items-center gap-1 border-b bg-white px-5 py-3">

                        {/* Bold */}
                        <Button
                            type="button"
                            size="icon"
                            variant={editorState?.bold ? "secondary" : "ghost"}
                            className={editorState?.bold ? "bg-blue-100 text-blue-700 hover:bg-blue-200" : ""}
                            onClick={() => editor.chain().focus().toggleBold().run()}
                            aria-label="Bold"
                            aria-pressed={editorState?.bold}
                        >
                            <Bold className="size-4" />
                        </Button>

                        {/* Italic */}
                        <Button
                            type="button"
                            size="icon"
                            variant={editorState?.italic ? "secondary" : "ghost"}
                            className={editorState?.italic ? "bg-blue-100 text-blue-700 hover:bg-blue-200" : ""}
                            onClick={() => editor.chain().focus().toggleItalic().run()}
                            aria-label="Italic"
                            aria-pressed={editorState?.italic}
                        >
                            <Italic className="size-4" />
                        </Button>

                        {/* Underline */}
                        <Button
                            type="button"
                            size="icon"
                            variant={editorState?.underline ? "secondary" : "ghost"}
                            className={editorState?.underline ? "bg-blue-100 text-blue-700 hover:bg-blue-200" : ""}
                            onClick={() => editor.chain().focus().toggleUnderline().run()}
                            aria-label="Underline"
                            aria-pressed={editorState?.underline}
                        >
                            <UnderlineIcon className="size-4" />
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

                        <div className="mx-2 h-6 w-px bg-slate-200" />

                        {/* Heading 1 */}
                        <Button
                            type="button"
                            size="icon"
                            variant={editorState?.heading1 ? "secondary" : "ghost"}
                            className={editorState?.heading1 ? "bg-blue-100 text-blue-700 hover:bg-blue-200" : ""}
                            onClick={() =>
                                editor.chain().focus().toggleHeading({ level: 1 }).run()
                            }
                            aria-label="Heading 1"
                            aria-pressed={editorState?.heading1}
                        >
                            <Heading1 className="size-4" />
                        </Button>

                        {/* Heading 2 */}
                        <Button
                            type="button"
                            size="icon"
                            variant={editorState?.heading2 ? "secondary" : "ghost"}
                            className={editorState?.heading2 ? "bg-blue-100 text-blue-700 hover:bg-blue-200" : ""}
                            onClick={() =>
                                editor.chain().focus().toggleHeading({ level: 2 }).run()
                            }
                            aria-label="Heading 2"
                            aria-pressed={editorState?.heading2}
                        >
                            <Heading2 className="size-4" />
                        </Button>

                        <div className="mx-2 h-6 w-px bg-slate-200" />

                        {/* Bullet list */}
                        <Button
                            type="button"
                            size="icon"
                            variant={editorState?.bulletList ? "secondary" : "ghost"}
                            className={editorState?.bulletList ? "bg-blue-100 text-blue-700 hover:bg-blue-200" : ""}
                            onClick={() =>
                                editor.chain().focus().toggleBulletList().run()
                            }
                            aria-label="Bullet list"
                            aria-pressed={editorState?.bulletList}
                        >
                            <List className="size-4" />
                        </Button>

                        {/* Numbered list */}
                        <Button
                            type="button"
                            size="icon"
                            variant={editorState?.orderedList ? "secondary" : "ghost"}
                            className={editorState?.orderedList ? "bg-blue-100 text-blue-700 hover:bg-blue-200" : ""}
                            onClick={() =>
                                editor.chain().focus().toggleOrderedList().run()
                            }
                            aria-label="Numbered list"
                            aria-pressed={editorState?.orderedList}
                        >
                            <ListOrdered className="size-4" />
                        </Button>
                    </div>

                    {/* Editor */}
                    <EditorContent editor={editor} />
                </div>

                {error && (
                    <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                        {error}
                    </div>
                )}

                <p className="mt-4 text-center text-xs text-slate-400">
                    Your document will be saved when you click Save.
                </p>
            </main>
        </div>
    );
}
