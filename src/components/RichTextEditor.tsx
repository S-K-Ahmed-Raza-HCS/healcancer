'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import { Bold, Italic, List, ListOrdered, Quote, Undo, Redo, Code, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';
import { useCallback } from 'react';

interface RichTextEditorProps {
    content: string;
    onChange: (content: string) => void;
    editable?: boolean;
}

export function RichTextEditor({ content, onChange, editable = true }: RichTextEditorProps) {
    const editor = useEditor({
        extensions: [
            StarterKit,
            Image,
            Link.configure({
                openOnClick: false,
            }),
        ],
        content: content,
        editable: editable,
        immediatelyRender: false,
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML());
        },
        editorProps: {
            attributes: {
                class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-xl focus:outline-none min-h-[300px] p-4 bg-white rounded-b-md border border-t-0 border-gray-200 text-black prose-headings:text-black prose-p:text-black prose-strong:text-black prose-li:text-black',
            },
        },
    });

    const setLink = useCallback(() => {
        if (!editor) return;
        const previousUrl = editor.getAttributes('link').href;
        const url = window.prompt('URL', previousUrl);

        if (url === null) return;
        if (url === '') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run();
            return;
        }

        editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    }, [editor]);

    const addImage = useCallback(() => {
        if (!editor) return;
        const url = window.prompt('Image URL');

        if (url) {
            editor.chain().focus().setImage({ src: url }).run();
        }
    }, [editor]);

    if (!editor) {
        return null;
    }

    if (!editable) {
         return <EditorContent editor={editor} />;
    }

    return (
        <div className="flex flex-col rounded-md border border-gray-200">
            <div className="flex flex-wrap gap-2 p-2 bg-gray-50 border-b border-gray-200 rounded-t-md">
                <button
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    disabled={!editor.can().chain().focus().toggleBold().run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive('bold') ? 'bg-black text-white hover:bg-black/90' : 'text-gray-600 hover:bg-gray-200'}`}
                    type="button"
                >
                    <Bold className="w-4 h-4" />
                </button>
                <button
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    disabled={!editor.can().chain().focus().toggleItalic().run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive('italic') ? 'bg-black text-white hover:bg-black/90' : 'text-gray-600 hover:bg-gray-200'}`}
                    type="button"
                >
                    <Italic className="w-4 h-4" />
                </button>
                <div className="w-px h-6 bg-gray-300 mx-1 self-center" />
                <button
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive('bulletList') ? 'bg-black text-white hover:bg-black/90' : 'text-gray-600 hover:bg-gray-200'}`}
                    type="button"
                >
                    <List className="w-4 h-4" />
                </button>
                <button
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive('orderedList') ? 'bg-black text-white hover:bg-black/90' : 'text-gray-600 hover:bg-gray-200'}`}
                    type="button"
                >
                    <ListOrdered className="w-4 h-4" />
                </button>
                <div className="w-px h-6 bg-gray-300 mx-1 self-center" />
                <button
                    onClick={setLink}
                    className={`p-1.5 rounded transition-colors ${editor.isActive('link') ? 'bg-black text-white hover:bg-black/90' : 'text-gray-600 hover:bg-gray-200'}`}
                    type="button"
                >
                    <LinkIcon className="w-4 h-4" />
                </button>
                <button
                    onClick={addImage}
                    className="p-1.5 rounded transition-colors text-gray-600 hover:bg-gray-200"
                    type="button"
                >
                    <ImageIcon className="w-4 h-4" />
                </button>
                 <div className="w-px h-6 bg-gray-300 mx-1 self-center" />
                 <button
                    onClick={() => editor.chain().focus().toggleBlockquote().run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive('blockquote') ? 'bg-black text-white hover:bg-black/90' : 'text-gray-600 hover:bg-gray-200'}`}
                    type="button"
                >
                    <Quote className="w-4 h-4" />
                </button>
                 <button
                    onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive('codeBlock') ? 'bg-black text-white hover:bg-black/90' : 'text-gray-600 hover:bg-gray-200'}`}
                    type="button"
                >
                    <Code className="w-4 h-4" />
                </button>
                <div className="flex-grow" />
                 <button
                    onClick={() => editor.chain().focus().undo().run()}
                    disabled={!editor.can().chain().focus().undo().run()}
                    className="p-1.5 rounded transition-colors text-gray-600 hover:bg-gray-200 disabled:opacity-30"
                    type="button"
                >
                    <Undo className="w-4 h-4" />
                </button>
                <button
                    onClick={() => editor.chain().focus().redo().run()}
                    disabled={!editor.can().chain().focus().redo().run()}
                    className="p-1.5 rounded transition-colors text-gray-600 hover:bg-gray-200 disabled:opacity-30"
                    type="button"
                >
                    <Redo className="w-4 h-4" />
                </button>
            </div>

            {/* Editor Area */}
            <div className="tiptap-editor-container">
                 <EditorContent editor={editor} />
            </div>
        </div>
    );
}

// Add some styles locally or ensure typography plugin is installed
// Ideally we should add @tailwindcss/typography plugin to tailwind.config.ts but I'll assume basic styling or user can refine.
