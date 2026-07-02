'use client';

import { useMemo, useState } from 'react';

interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  id?: string;
  /** Produtos já cadastrados deste cliente — aparecem como sugestões clicáveis. */
  suggestions?: string[];
}

export function TagInput({ value, onChange, placeholder = 'Adicionar…', id, suggestions }: TagInputProps) {
  const [draft, setDraft] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  function addTag(raw: string) {
    const v = raw.trim().replace(/,/g, '');
    setDraft('');
    setIsOpen(false);
    if (!v || value.includes(v)) return;
    onChange([...value, v]);
  }

  function addTags(raws: string[]) {
    const next = [...value];
    for (const raw of raws) {
      const v = raw.trim().replace(/,/g, '');
      if (v && !next.includes(v)) next.push(v);
    }
    setDraft('');
    if (next.length !== value.length) onChange(next);
  }

  function removeLast() {
    if (!value.length) return;
    onChange(value.slice(0, -1));
  }

  function removeAt(tag: string) {
    onChange(value.filter((t) => t !== tag));
  }

  const filteredSuggestions = useMemo(() => {
    if (!suggestions?.length) return [];
    const q = draft.trim().toLowerCase();
    return suggestions
      .filter((s) => !value.includes(s))
      .filter((s) => !q || s.toLowerCase().includes(q))
      .slice(0, 8);
  }, [suggestions, draft, value]);

  const showDropdown = isOpen && filteredSuggestions.length > 0;

  return (
    <div style={{ position: 'relative' }}>
      <div className="tag-field" onClick={() => document.getElementById(id ?? '')?.focus()}>
        {value.map((tag) => (
          <span className="tag-chip" key={tag}>
            <span className="tag-chip-text" title={tag}>
              {tag}
            </span>
            <button
              type="button"
              className="tag-rm"
              onClick={(e) => {
                e.stopPropagation();
                removeAt(tag);
              }}
            >
              ×
            </button>
          </span>
        ))}
        <input
          id={id}
          className="tag-txt"
          placeholder={placeholder}
          autoComplete="off"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setIsOpen(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              addTag(draft);
            } else if (e.key === 'Backspace' && draft === '') {
              removeLast();
            } else if (e.key === 'Escape') {
              setIsOpen(false);
            }
          }}
          onPaste={(e) => {
            e.preventDefault();
            const text = e.clipboardData.getData('text');
            addTags(text.split(/[,\n]+/));
          }}
        />
      </div>
      {showDropdown && (
        <div className="tag-suggestions">
          {filteredSuggestions.map((s) => (
            <button
              type="button"
              key={s}
              className="tag-suggestion-item"
              // onMouseDown (não onClick) para disparar antes do onBlur do input fechar a lista
              onMouseDown={(e) => {
                e.preventDefault();
                addTag(s);
              }}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
