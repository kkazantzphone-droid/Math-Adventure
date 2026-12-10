import { useId, useLayoutEffect, useRef, useState } from 'react';
import {
  decodeCheckpoint,
  encodeCheckpoint,
  MAX_CHECKPOINT_LENGTH,
  type GalaxyCheckpoint,
} from '../../domain/infinity-galaxy/checkpoint';
import { flightSaveCopy } from '../../presentation/localisation/flight-save-copy';
import type { PrototypeLocale } from '../../presentation/localisation/locales';
import { readFlightFile } from './flight-save-file';
import './flight-saves.css';

type Notice = 'download' | 'loaded' | 'invalid' | 'unavailable' | 'changed';

export function FlightSaves({
  checkpoint,
  onRestore,
  uiLocale,
  disabled,
  portableSave,
}: {
  readonly checkpoint: GalaxyCheckpoint;
  readonly onRestore: (checkpoint: GalaxyCheckpoint) => void;
  readonly uiLocale: PrototypeLocale;
  readonly disabled: boolean;
  readonly portableSave?: (code: string) => Blob;
}) {
  const copy = flightSaveCopy(uiLocale);
  const code = encodeCheckpoint(checkpoint);
  const inputId = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const request = useRef(0);
  const pickerRequest = useRef<number | null>(null);
  const [entered, setEntered] = useState('');
  const [result, setResult] = useState<{ code: string; notice: Notice } | null>(
    null,
  );
  // Invalidate a pending file read on any world change, suspension or unmount,
  // even when play later returns to exactly the same position.
  useLayoutEffect(
    () => () => {
      request.current++;
    },
    [code, disabled],
  );
  const notice = result?.code === code ? result.notice : null;

  function save() {
    if (disabled) return;
    request.current++;
    try {
      const blob = portableSave
        ? portableSave(code)
        : new Blob([code + '\n'], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      try {
        link.download = `Infinity-Galaxy-${code}.${portableSave ? 'html' : 'txt'}`;
        link.href = url;
        link.hidden = true;
        document.body.append(link);
        link.click();
      } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      setResult({ code, notice: 'download' });
    } catch {
      setResult({ code, notice: 'unavailable' });
    }
  }

  function restore(next: GalaxyCheckpoint | null) {
    if (!next) {
      setResult({ code, notice: 'invalid' });
      return;
    }
    setEntered('');
    setResult({ code: encodeCheckpoint(next), notice: 'loaded' });
    onRestore(next);
  }

  async function openFile(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    const openedAt = pickerRequest.current;
    pickerRequest.current = null;
    if (disabled || !file) return;
    if (openedAt !== null && openedAt !== request.current) {
      setResult({ code, notice: 'changed' });
      return;
    }
    const ticket = ++request.current;
    let restored: GalaxyCheckpoint | null = null;
    try {
      restored = await readFlightFile(file);
    } catch {
      // The selected file may have moved or access may have been withdrawn.
    }
    if (ticket === request.current) restore(restored);
  }

  return (
    <section className="galaxy-saves" lang={uiLocale} aria-label={copy.label}>
      <div className="galaxy-save-buttons">
        <button
          type="button"
          data-flight-save
          disabled={disabled}
          onClick={save}
        >
          <span aria-hidden="true">↓</span> {copy.save}
        </button>
        <button
          type="button"
          data-flight-open-button
          disabled={disabled}
          onClick={() => {
            pickerRequest.current = ++request.current;
            fileInput.current?.click();
          }}
        >
          <span aria-hidden="true">↑</span> {copy.open}
        </button>
        <input
          hidden
          ref={fileInput}
          type="file"
          accept=".html,.txt"
          data-flight-open
          disabled={disabled}
          aria-label={copy.open}
          onChange={(event) => {
            void openFile(event.currentTarget);
          }}
        />
      </div>
      <p
        className="galaxy-save-notice"
        data-flight-save-status={notice ?? ''}
        aria-live="polite"
        aria-atomic="true"
      >
        {notice &&
          copy[notice === 'download' && !portableSave ? 'pass' : notice]}
      </p>
      <details className="galaxy-flight-code">
        <summary
          data-flight-code-toggle
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : undefined}
          onClick={(event) => {
            if (disabled) event.preventDefault();
          }}
        >
          {copy.code}
        </summary>
        <p>{copy.codeHint}</p>
        <code data-flight-code>{code}</code>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (disabled) return;
            request.current++;
            restore(decodeCheckpoint(entered.trim().toUpperCase()));
          }}
        >
          <label htmlFor={inputId}>{copy.enter}</label>
          <input
            id={inputId}
            data-flight-code-input
            value={entered}
            maxLength={MAX_CHECKPOINT_LENGTH}
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            disabled={disabled}
            onChange={(event) => setEntered(event.currentTarget.value)}
          />
          <button
            type="submit"
            data-flight-code-load
            disabled={disabled || !entered.trim()}
          >
            {copy.restore}
          </button>
        </form>
      </details>
    </section>
  );
}
