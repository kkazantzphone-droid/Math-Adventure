import {
  decodeCheckpoint,
  MAX_CHECKPOINT_LENGTH,
} from '../../domain/infinity-galaxy/checkpoint';

/** Read the user-selected position only, never the playable HTML body. */
export async function readFlightFile(file: Blob) {
  if (file.size === 0) return null;
  const head = await file.slice(0, 128).text();
  const marker =
    /^<!doctype html>\n<!--INFINITY-GALAXY-CHECKPOINT:([A-Z0-9-]+)-->\n/.exec(
      head,
    );
  if (marker) return decodeCheckpoint(marker[1]);
  if (file.size > MAX_CHECKPOINT_LENGTH + 2) return null;
  return decodeCheckpoint(head.replace(/\r?\n$/, ''));
}
