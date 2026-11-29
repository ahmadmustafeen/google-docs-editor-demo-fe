
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Image from "@tiptap/extension-image";

import {
    Table,
    TableRow,
    TableHeader,
    TableCell,
} from "@tiptap/extension-table";

import type { Extensions } from "@tiptap/core";

export const editorExtensions: Extensions = [
    StarterKit,
    Underline,
    Image.configure({
        inline: false,
        allowBase64: true,
    }),
    Table.configure({
        resizable: true,
    }),
    TableRow,
    TableHeader,
    TableCell,
];
