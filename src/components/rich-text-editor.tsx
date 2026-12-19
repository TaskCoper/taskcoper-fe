import '@/components/tiptap-node/blockquote-node/blockquote-node.scss'
import '@/components/tiptap-node/code-block-node/code-block-node.scss'
import '@/components/tiptap-node/heading-node/heading-node.scss'
import '@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node.scss'
import '@/components/tiptap-node/image-node/image-node.scss'
import '@/components/tiptap-node/image-upload-node/image-upload-node.scss'
import '@/components/tiptap-node/list-node/list-node.scss'
import '@/components/tiptap-node/paragraph-node/paragraph-node.scss'

import { BlockquoteButton } from '@/components/tiptap-ui/blockquote-button'
import { CodeBlockButton } from '@/components/tiptap-ui/code-block-button'
import { HeadingDropdownMenu } from '@/components/tiptap-ui/heading-dropdown-menu'
import { ImageUploadButton } from '@/components/tiptap-ui/image-upload-button'
import { LinkPopover } from '@/components/tiptap-ui/link-popover'
import { ListDropdownMenu } from '@/components/tiptap-ui/list-dropdown-menu'
import { MarkButton } from '@/components/tiptap-ui/mark-button'
import { FieldError } from '@/components/ui/field'
import { useUploadFileWithToast } from '@/hooks/use-upload-file-with-toast'
import type { I18nKey } from '@/lib/i18n/types'
import { useTenantTranslation } from '@/lib/i18n/use-tenant-translation'
import { MAX_UPLOAD_IMAGE_SIZE } from '@/shared/constants'
import { cn } from '@/shared/utils'
import FileHandler from '@tiptap/extension-file-handler'
import { Image } from '@tiptap/extension-image'
import { Placeholder } from '@tiptap/extensions'
import { Markdown } from '@tiptap/markdown'
import { type Editor, EditorContent, EditorContext, useEditor } from '@tiptap/react'
import { StarterKit } from '@tiptap/starter-kit'
import { MoreHorizontalIcon, PaperclipIcon } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { toast } from 'sonner'
import { softInsetSurfaceClasses } from '../shared/effects'
import { ImageUploadNode } from './tiptap-node/image-upload-node'
import { Button } from './tiptap-ui-primitive/button'
import { Card, CardBody } from './tiptap-ui-primitive/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from './tiptap-ui-primitive/dropdown-menu'
import { Progress } from './ui/progress'

type RichTextFormat = 'html' | 'markdown'

export type RichTextEditorVariant = 'card' | 'fullscreen'

interface RichTextEditorProps {
  isDisplay?: boolean
  isInitialFocus?: boolean
  compact?: boolean
  content: string
  placeholder?: I18nKey
  /** The serialized editor value, in the requested output format. */
  onChange: (value: string) => void
  /**
   * Format emitted by `onChange`. Content is accepted as either HTML or Markdown so
   * existing HTML values can be migrated seamlessly after the next save.
   */
  outputFormat?: RichTextFormat
  invalid?: boolean
  error?: { message?: string }
  className?: string
  displayError?: boolean
  variant?: RichTextEditorVariant
}

// Helper function to extract user IDs from Tiptap's JSON structure.
/**
 * Nội dung rỗng phải đi đường HTML: parser markdown dựng ra doc không có child nào
 * (`{"type":"doc"}`, selection ở depth 0), nên `editor.can()` chặn hết heading/list/link/code
 * block tới khi user click vào editor mới có paragraph. Parse '' theo HTML thì doc có sẵn một
 * paragraph rỗng và toolbar hiện đủ ngay từ đầu.
 */
const contentFormat = (content: string): RichTextFormat =>
  !content?.trim() || /<\/?[a-z][^>]*>/i.test(content) ? 'html' : 'markdown'

export default function RichTextEditor({
  content,
  isDisplay = true,
  isInitialFocus = false,
  compact = false,
  onChange,
  outputFormat = 'html',
  placeholder = 'richTextEditor.placeholder',
  invalid = false,
  error,
  className,
  displayError = true,
  variant = 'card'
}: RichTextEditorProps) {
  const isFullscreen = variant === 'fullscreen'
  const { t, i18n } = useTenantTranslation()
  const { uploadFileWithToast } = useUploadFileWithToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const placeholderText: string = t(placeholder)

  const handleUploadAndInsertFile = useCallback(
    async (editor: Editor, file: File, pos?: number) => {
      await uploadFileWithToast({
        file,
        renderProgress: (progress) => (
          <div className='w-72 space-y-1'>
            <Progress value={progress} className='w-full' />
            <p className='text-xs text-muted-foreground'>{progress}%</p>
          </div>
        ),
        onUploaded: (url) => {
          const insertPos = pos ?? editor.state.selection.anchor
          const isImage = file.type.startsWith('image/')

          if (isImage) {
            editor
              .chain()
              .insertContentAt(insertPos, {
                type: 'image',
                attrs: { src: url }
              })
              .focus()
              .run()
            return
          }

          editor
            .chain()
            .insertContentAt(insertPos, {
              type: 'text',
              text: file.name,
              marks: [
                {
                  type: 'link',
                  attrs: { href: url, target: '_blank' }
                }
              ]
            })
            .focus()
            .run()
        }
      })
    },
    [uploadFileWithToast]
  )

  const extensions = useMemo(
    () => [
      StarterKit,
      Markdown,
      Image,
      FileHandler.configure({
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
        onDrop: (currentEditor, files, pos) => {
          files.forEach((file) => {
            handleUploadAndInsertFile(currentEditor, file, pos)
          })
        },
        onPaste: (currentEditor, files, htmlContent) => {
          if (htmlContent) {
            // if there is htmlContent, let other extensions handle insertion via inputRule
            return false
          }
          files.forEach((file) => {
            handleUploadAndInsertFile(currentEditor, file)
          })
        }
      }),
      ImageUploadNode.configure({
        accept: 'image/*',
        maxSize: MAX_UPLOAD_IMAGE_SIZE,
        limit: 1,
        upload: async (file) => {
          const url = await uploadFileWithToast({
            file,
            renderProgress: (progress) => (
              <div className='w-72 space-y-1'>
                <Progress value={progress} className='w-full' />
                <p className='text-xs text-muted-foreground'>{progress}%</p>
              </div>
            )
          })

          return url ?? ''
        },
        onError: (error) => {
          if (error instanceof Error) {
            toast.error(error.message)
          }
        }
      }),
      Placeholder.configure({
        placeholder: ({ editor }) => {
          if (editor.isEmpty) {
            return placeholderText
          }
          return ''
        },
        emptyEditorClass: 'is-editor-empty'
      })
    ],
    [handleUploadAndInsertFile, placeholderText, uploadFileWithToast]
  )

  const editor = useEditor(
    {
      extensions: extensions,
      editorProps: {
        attributes: {
          class: cn(
            'prose prose-sm sm:prose-base lg:prose-lg xl:prose-2xl overflow-auto p-4',
            isFullscreen ? 'min-h-0 w-full max-w-none flex-1' : 'min-h-48 max-h-96',
            className
          )
        }
      },
      content,
      contentType: contentFormat(content),
      onUpdate: ({ editor }) => {
        const currentValue = editor.isEmpty ? '' : outputFormat === 'markdown' ? editor.getMarkdown() : editor.getHTML()

        onChange(currentValue)
      },
      // Don't render immediately on the server to avoid SSR issues
      immediatelyRender: false
    },
    [i18n.language, placeholderText]
  )

  useEffect(() => {
    if (isDisplay && isInitialFocus && editor) {
      setTimeout(() => {
        editor.commands.focus('end')
      }, 0)
    }
  }, [isDisplay, isInitialFocus, editor])

  useEffect(() => {
    if (!editor) return

    const inputFormat = contentFormat(content)
    const currentValue = editor.isEmpty ? '' : inputFormat === 'markdown' ? editor.getMarkdown() : editor.getHTML()

    if (content !== currentValue) {
      editor.commands.setContent(content, { contentType: inputFormat })
    }
  }, [content, editor])

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!editor || !e.target.files) return

    const files = Array.from(e.target.files)
    files.forEach((file) => {
      handleUploadAndInsertFile(editor, file)
    })

    // Reset the input so the same file can be selected again
    e.target.value = ''
  }

  if (isDisplay && editor) {
    return (
      <div className={cn('space-y-1', isFullscreen && 'flex min-h-0 flex-1 flex-col space-y-0')}>
        <EditorContext.Provider value={{ editor }}>
          <div
            className={cn(
              'bg-background',
              isFullscreen
                ? 'flex min-h-0 w-full flex-1 flex-col'
                : cn(
                    'border focus-within:ring-2',
                    invalid
                      ? 'border-destructive focus-within:ring-destructive'
                      : 'border-border focus-within:ring-primary',
                    softInsetSurfaceClasses
                  )
            )}
          >
            <div
              className={cn(
                'p-2 flex gap-2 border-b items-center flex-wrap',
                isFullscreen && 'sticky top-0 z-10 shrink-0 bg-background'
              )}
            >
              {compact ? (
                // Compact toolbar for narrow spaces
                <>
                  <HeadingDropdownMenu
                    editor={editor}
                    levels={[1, 2, 3, 4, 5, 6]}
                    hideWhenUnavailable={true}
                    portal={false}
                  />

                  <div className='w-px h-6 bg-border' />

                  <div className='flex gap-0.5'>
                    <MarkButton type='bold' />
                    <MarkButton type='italic' />
                  </div>

                  <div className='w-px h-6 bg-border' />

                  <div className='flex gap-0.5'>
                    <LinkPopover editor={editor} hideWhenUnavailable={true} autoOpenOnLinkActive={true} />

                    <ImageUploadButton editor={editor} hideWhenUnavailable={true} />

                    <Button
                      type='button'
                      data-style='ghost'
                      className='size-8'
                      onClick={() => fileInputRef.current?.click()}
                      title={t('richTextEditor.attachFile')}
                    >
                      <PaperclipIcon className='size-4' />
                    </Button>
                    <input
                      ref={fileInputRef}
                      type='file'
                      multiple
                      className='hidden'
                      onChange={handleFileInputChange}
                    />
                  </div>

                  <div className='w-px h-6 bg-border' />

                  <ListDropdownMenu
                    editor={editor}
                    types={['bulletList', 'orderedList']}
                    hideWhenUnavailable={true}
                    portal={false}
                  />

                  <div className='w-px h-6 bg-border' />

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button type='button' data-style='ghost' title={t('common.ui.more')}>
                        <MoreHorizontalIcon className='tiptap-button-icon' />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align='end' sideOffset={8} className='min-w-0'>
                      <Card>
                        <CardBody className='flex flex-col gap-1'>
                          <MarkButton type='strike' text={t('richTextEditor.strikethrough')} />
                          <MarkButton type='code' text={t('richTextEditor.inlineCode')} />
                          <BlockquoteButton editor={editor} text={t('richTextEditor.blockquote.label')} />
                          <CodeBlockButton
                            editor={editor}
                            hideWhenUnavailable={true}
                            text={t('richTextEditor.codeBlock.label')}
                          />
                        </CardBody>
                      </Card>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                // Full toolbar
                <>
                  {/* Headings */}
                  <HeadingDropdownMenu
                    editor={editor}
                    levels={[1, 2, 3, 4, 5, 6]}
                    hideWhenUnavailable={true}
                    portal={false}
                  />

                  <div className='w-px h-6 bg-border' />

                  {/* Marks */}
                  <div className='flex gap-0.5'>
                    <MarkButton type='bold' />
                    <MarkButton type='italic' />
                    <MarkButton type='strike' />
                    <MarkButton type='code' />
                  </div>

                  <div className='w-px h-6 bg-border' />

                  {/* Lists */}
                  <ListDropdownMenu
                    editor={editor}
                    types={['bulletList', 'orderedList']}
                    hideWhenUnavailable={true}
                    portal={false}
                  />

                  <div className='w-px h-6 bg-border' />

                  <div className='flex gap-0.5'>
                    {/* Links */}
                    <LinkPopover editor={editor} hideWhenUnavailable={true} autoOpenOnLinkActive={true} />

                    {/* Images */}
                    <ImageUploadButton editor={editor} hideWhenUnavailable={true} />

                    {/* File Attachments */}
                    <Button
                      type='button'
                      data-style='ghost'
                      className='size-8'
                      onClick={() => fileInputRef.current?.click()}
                      title={t('richTextEditor.attachFile')}
                    >
                      <PaperclipIcon className='size-4' />
                    </Button>
                    <input
                      ref={fileInputRef}
                      type='file'
                      multiple
                      className='hidden'
                      onChange={handleFileInputChange}
                    />
                  </div>

                  <div className='w-px h-6 bg-border' />

                  <div className='flex gap-0.5'>
                    {/* Blockquotes */}
                    <BlockquoteButton editor={editor} />

                    {/* Code blocks */}
                    <CodeBlockButton editor={editor} hideWhenUnavailable={true} />
                  </div>
                </>
              )}
            </div>

            <EditorContent editor={editor} className={cn(isFullscreen && 'flex min-h-0 flex-1 flex-col')} />
          </div>
        </EditorContext.Provider>

        {displayError && <div className='min-h-4'>{<FieldError className='text-xs' errors={[error]} />}</div>}
      </div>
    )
  }
}
