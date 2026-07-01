'use client';

import { useState } from 'react';

interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  id?: string;
}

export function TagInput({ value, onChange, placeholder = 'Adicionar…', id }: TagInputProps) {
  const [draft, setDraft] = useState('');

  function addTag(raw: string) {
    const v = raw.trim().replace(/,/g, '');
    setDraft('');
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

  return (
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
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            addTag(draft);
          } else if (e.key === 'Backspace' && draft === '') {
            removeLast();
          }
        }}
        onPaste={(e) => {
          e.preventDefault();
          const text = e.clipboardData.getData('text');
          addTags(text.split(/[,\n]+/));
        }}
      />
    </div>
  );
}
