'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import FontFamily from '@tiptap/extension-font-family';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import Youtube from '@tiptap/extension-youtube';
import Placeholder from '@tiptap/extension-placeholder';
import {
    Bold, Italic, Underline as UnderlineIcon, Strikethrough, Subscript as SubscriptIcon, Superscript as SuperscriptIcon,
    List, ListOrdered, Quote, Undo, Redo, Code, Link as LinkIcon, Image as ImageIcon, Youtube as YoutubeIcon,
    AlignLeft, AlignCenter, AlignRight, AlignJustify, Type, Palette, Table as TableIcon,
    Heading1, Heading2, Heading3, Pilcrow, MoreHorizontal, CheckSquare
} from 'lucide-react';
import { useCallback, useState } from 'react';

interface RichTextEditorProps {
    content: string;
    onChange: (content: string) => void;
    editable?: boolean;
}

const MenuButton = ({
    onClick,
    isActive = false,
    disabled = false,
    children,
    title,
}: {
    onClick: () => void;
    isActive?: boolean;
    disabled?: boolean;
    children: React.ReactNode;
    title?: string;
}) => (
    <button
        onClick={onClick}
        disabled={disabled}
        title={title}
        type="button"
        className={`p-1.5 rounded transition-colors text-sm ${
            isActive
                ? 'bg-blue-100 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100'
        } disabled:opacity-30 disabled:cursor-not-allowed`}
    >
        {children}
    </button>
);

export function RichTextEditor({ content, onChange, editable = true }: RichTextEditorProps) {
    const editor = useEditor({
        extensions: [
            StarterKit,
            Underline,
            Subscript,
            Superscript,
            TextStyle,
            Color,
            Highlight,
            FontFamily,
            Image,
            Youtube.configure({
                controls: false,
            }),
            Link.configure({
                openOnClick: false,
                autolink: true,
            }),
            TextAlign.configure({
                types: ['heading', 'paragraph'],
            }),
            Table.configure({
                resizable: true,
            }),
            TableRow,
            TableHeader,
            TableCell,
            Placeholder.configure({
                placeholder: 'Write something amazing...',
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
                class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-xl focus:outline-none min-h-[300px] p-6 bg-white max-w-none prose-headings:font-bold prose-h1:text-4xl prose-h2:text-3xl prose-a:text-blue-600 prose-img:rounded-lg',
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

    const [isImageModalOpen, setIsImageModalOpen] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageAlt, setImageAlt] = useState('');
    const [isUploading, setIsUploading] = useState(false);

    const addImage = useCallback(() => {
        setIsImageModalOpen(true);
        setImageFile(null);
        setImageAlt('');
    }, []);

    const addYoutube = useCallback(() => {
        if (!editor) return;
        const url = window.prompt('YouTube Video URL');
        if (url) {
            editor.commands.setYoutubeVideo({ src: url });
        }
    }, [editor]);

    if (!editor) {
        return null;
    }

    if (!editable) {
        return <EditorContent editor={editor} />;
    }

    return (
        <div className="flex flex-col rounded-lg border border-gray-200 bg-white shadow-sm">
            {/* Toolbar */}
            <div className="flex flex-col bg-gray-50 border-b border-gray-200 sticky top-0 z-10 rounded-t-lg">
                
                {/* Top Row - Basic Formatting */}
                <div className="flex flex-wrap items-center gap-1 p-2 border-b border-gray-100">
                    <div className="flex items-center gap-0.5 mr-2">
                        <select
                            className="h-8 text-sm border-gray-300 rounded bg-transparent focus:ring-0 focus:border-blue-500 cursor-pointer"
                            onChange={(e) => {
                                const level = parseInt(e.target.value);
                                if (level === 0) editor.chain().focus().setParagraph().run();
                                else editor.chain().focus().toggleHeading({ level: level as 1|2|3|4|5|6 }).run();
                            }}
                            value={editor.isActive('heading', { level: 1 }) ? '1' : 
                                   editor.isActive('heading', { level: 2 }) ? '2' :
                                   editor.isActive('heading', { level: 3 }) ? '3' : '0'}
                        >
                            <option value="0">Normal</option>
                            <option value="1">Heading 1</option>
                            <option value="2">Heading 2</option>
                            <option value="3">Heading 3</option>
                            <option value="4">Heading 4</option>
                        </select>
                    </div>

                    <div className="w-px h-6 bg-gray-300 mx-1" />

                    <MenuButton onClick={() => editor.chain().focus().toggleBold().run()} isActive={editor.isActive('bold')} title="Bold (Ctrl+B)">
                        <Bold className="w-4 h-4" />
                    </MenuButton>
                    <MenuButton onClick={() => editor.chain().focus().toggleItalic().run()} isActive={editor.isActive('italic')} title="Italic (Ctrl+I)">
                        <Italic className="w-4 h-4" />
                    </MenuButton>
                    <MenuButton onClick={() => editor.chain().focus().toggleUnderline().run()} isActive={editor.isActive('underline')} title="Underline (Ctrl+U)">
                        <UnderlineIcon className="w-4 h-4" />
                    </MenuButton>
                    <MenuButton onClick={() => editor.chain().focus().toggleStrike().run()} isActive={editor.isActive('strike')} title="Strikethrough">
                        <Strikethrough className="w-4 h-4" />
                    </MenuButton>
                     <MenuButton onClick={() => editor.chain().focus().unsetAllMarks().run()} title="Clear Formatting">
                        <Type className="w-4 h-4" />
                    </MenuButton>

                    <div className="w-px h-6 bg-gray-300 mx-1" />

                    <input
                        type="color"
                        onInput={event => editor.chain().focus().setColor((event.target as HTMLInputElement).value).run()}
                        value={editor.getAttributes('textStyle').color || '#000000'}
                        className="w-8 h-8 p-1 cursor-pointer bg-transparent border-none"
                        title="Text Color"
                    />
                     <MenuButton onClick={() => editor.chain().focus().toggleHighlight().run()} isActive={editor.isActive('highlight')} title="Highlight">
                        <Palette className="w-4 h-4" />
                    </MenuButton>

                     <div className="w-px h-6 bg-gray-300 mx-1" />

                    <MenuButton onClick={() => editor.chain().focus().setTextAlign('left').run()} isActive={editor.isActive({ textAlign: 'left' })} title="Align Left">
                        <AlignLeft className="w-4 h-4" />
                    </MenuButton>
                    <MenuButton onClick={() => editor.chain().focus().setTextAlign('center').run()} isActive={editor.isActive({ textAlign: 'center' })} title="Align Center">
                        <AlignCenter className="w-4 h-4" />
                    </MenuButton>
                    <MenuButton onClick={() => editor.chain().focus().setTextAlign('right').run()} isActive={editor.isActive({ textAlign: 'right' })} title="Align Right">
                        <AlignRight className="w-4 h-4" />
                    </MenuButton>
                </div>

                {/* Bottom Row - Insert & Lists */}
                <div className="flex flex-wrap items-center gap-1 p-2">
                     <MenuButton onClick={() => editor.chain().focus().toggleBulletList().run()} isActive={editor.isActive('bulletList')} title="Bullet List">
                        <List className="w-4 h-4" />
                    </MenuButton>
                    <MenuButton onClick={() => editor.chain().focus().toggleOrderedList().run()} isActive={editor.isActive('orderedList')} title="Ordered List">
                        <ListOrdered className="w-4 h-4" />
                    </MenuButton>
                    <MenuButton onClick={() => editor.chain().focus().toggleBlockquote().run()} isActive={editor.isActive('blockquote')} title="Quote">
                        <Quote className="w-4 h-4" />
                    </MenuButton>

                    <div className="w-px h-6 bg-gray-300 mx-1" />

                    <MenuButton onClick={setLink} isActive={editor.isActive('link')} title="Insert Link">
                        <LinkIcon className="w-4 h-4" />
                    </MenuButton>
                    <MenuButton onClick={addImage} title="Insert Image">
                        <ImageIcon className="w-4 h-4" />
                    </MenuButton>
                    <MenuButton onClick={addYoutube} title="Insert YouTube Video">
                        <YoutubeIcon className="w-4 h-4" />
                    </MenuButton>
                     <MenuButton onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} title="Insert Table">
                        <TableIcon className="w-4 h-4" />
                    </MenuButton>

                    <div className="flex-grow" />
                    
                    <MenuButton onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} title="Undo">
                        <Undo className="w-4 h-4" />
                    </MenuButton>
                    <MenuButton onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} title="Redo">
                        <Redo className="w-4 h-4" />
                    </MenuButton>
                </div>
            </div>

            {/* Editor Area */}
            <div className="tiptap-editor-container min-h-[500px] relative">
                {isImageModalOpen && (
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
                        <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                            <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                                <h3 className="font-semibold text-gray-900">Upload Image</h3>
                                <button onClick={() => setIsImageModalOpen(false)} className="text-gray-500 hover:text-gray-700">✕</button>
                            </div>
                            <div className="p-4 space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-700">Image File</label>
                                    <input 
                                        type="file" 
                                        accept="image/*" 
                                        onChange={(e) => e.target.files && setImageFile(e.target.files[0])} 
                                        className="w-full border border-gray-300 rounded-md p-2 text-sm" 
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-700">Alt Text (SEO)</label>
                                    <input 
                                        type="text" 
                                        value={imageAlt} 
                                        onChange={(e) => setImageAlt(e.target.value)} 
                                        placeholder="Describe the image..." 
                                        className="w-full border border-gray-300 rounded-md p-2 text-sm" 
                                    />
                                </div>
                            </div>
                            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-2">
                                <button 
                                    onClick={() => setIsImageModalOpen(false)} 
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button 
                                    disabled={!imageFile || isUploading}
                                    onClick={async () => {
                                        if (!imageFile || !editor) return;
                                        setIsUploading(true);
                                        const formData = new FormData();
                                        formData.append('file', imageFile);
                                        try {
                                            const res = await fetch('/api/upload/image', { method: 'POST', body: formData });
                                            if (!res.ok) throw new Error('Upload failed');
                                            const data = await res.json();
                                            editor.chain().focus().setImage({ src: data.secure_url, alt: imageAlt }).run();
                                            setIsImageModalOpen(false);
                                        } catch (err: any) {
                                            alert(err.message);
                                        } finally {
                                            setIsUploading(false);
                                        }
                                    }}
                                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {isUploading ? 'Uploading...' : 'Insert Image'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {editor && (
                    <BubbleMenu editor={editor} className="flex items-center gap-1 p-1 bg-white border border-gray-200 shadow-lg rounded-lg overflow-hidden z-50">
                        <MenuButton onClick={() => editor.chain().focus().toggleBold().run()} isActive={editor.isActive('bold')} title="Bold">
                            <Bold className="w-4 h-4" />
                        </MenuButton>
                        <MenuButton onClick={() => editor.chain().focus().toggleItalic().run()} isActive={editor.isActive('italic')} title="Italic">
                            <Italic className="w-4 h-4" />
                        </MenuButton>
                        <MenuButton onClick={() => editor.chain().focus().toggleUnderline().run()} isActive={editor.isActive('underline')} title="Underline">
                            <UnderlineIcon className="w-4 h-4" />
                        </MenuButton>
                        <MenuButton onClick={() => editor.chain().focus().toggleStrike().run()} isActive={editor.isActive('strike')} title="Strikethrough">
                            <Strikethrough className="w-4 h-4" />
                        </MenuButton>
                        <div className="w-px h-4 bg-gray-300 mx-1" />
                        <MenuButton onClick={setLink} isActive={editor.isActive('link')} title="Insert Link">
                            <LinkIcon className="w-4 h-4" />
                        </MenuButton>
                        <MenuButton onClick={() => editor.chain().focus().toggleHighlight().run()} isActive={editor.isActive('highlight')} title="Highlight">
                            <Palette className="w-4 h-4" />
                        </MenuButton>
                    </BubbleMenu>
                )}
                 <EditorContent editor={editor} className="min-h-[500px]" />
            </div>
            
            <style jsx global>{`
                .ProseMirror table {
                    border-collapse: collapse;
                    table-layout: fixed;
                    width: 100%;
                    margin: 0;
                    overflow: hidden;
                }
                .ProseMirror td,
                .ProseMirror th {
                    min-width: 1em;
                    border: 1px solid #ced4da;
                    padding: 3px 5px;
                    vertical-align: top;
                    box-sizing: border-box;
                    position: relative;
                }
                .ProseMirror th {
                    font-weight: bold;
                    text-align: left;
                    background-color: #f1f3f5;
                }
                .ProseMirror .selectedCell:after {
                    z-index: 2;
                    position: absolute;
                    content: "";
                    left: 0; right: 0; top: 0; bottom: 0;
                    background: rgba(200, 200, 255, 0.4);
                    pointer-events: none;
                }
                 .ProseMirror iframe {
                    width: 100%;
                    height: 400px;
                }
                .ProseMirror mark {
                    background-color: #ffe066;
                    border-radius: 0.2em;
                    padding: 0.1em 0.2em;
                }
                .ProseMirror mark[data-color] {
                    background-color: var(--tiptap-highlight-color);
                    color: inherit;
                }
            `}</style>
        </div>
    );
}

