import {
  Redo2,
  Search,
  Share2,
  Sparkles,
  Table,
  Undo2,
} from "lucide-react";
import { FC } from "react";

type EditorToolsBarProps = {
  onUndo: () => void;
  onRedo: () => void;
  onFind: () => void;
  onInsertTable: () => void;
  onSocialEmbed: () => void;
  onLinkPreview: () => void;
  onWritingAssist: () => void;
};

export const EditorToolsBar: FC<EditorToolsBarProps> = ({
  onUndo,
  onRedo,
  onFind,
  onInsertTable,
  onSocialEmbed,
  onLinkPreview,
  onWritingAssist,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 px-4 py-2 dark:border-gray-700">
      <button type="button" className="editor-tool-btn" onClick={onUndo} title="Undo">
        <Undo2 size={16} />
        Undo
      </button>
      <button type="button" className="editor-tool-btn" onClick={onRedo} title="Redo">
        <Redo2 size={16} />
        Redo
      </button>
      <button type="button" className="editor-tool-btn" onClick={onFind} title="Find and replace">
        <Search size={16} />
        Find
      </button>
      <button type="button" className="editor-tool-btn" onClick={onInsertTable} title="Insert table">
        <Table size={16} />
        Table
      </button>
      <button type="button" className="editor-tool-btn" onClick={onSocialEmbed} title="Embed social post">
        <Share2 size={16} />
        Social
      </button>
      <button type="button" className="editor-tool-btn" onClick={onLinkPreview} title="Insert link preview">
        Link preview
      </button>
      <button type="button" className="editor-tool-btn" onClick={onWritingAssist} title="Writing assist">
        <Sparkles size={16} />
        Assist
      </button>
    </div>
  );
};
