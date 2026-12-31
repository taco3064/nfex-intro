// Reads what an MP4 file says about its tracks. Only tests import this file, never the film.

type Box = { readonly type: string; readonly content: Buffer };

/**
 * The boxes an MP4 file, or a box that holds others, consists of. They are read one after the other
 * by their sizes, never searched for, because picture data can contain any sequence of bytes.
 */
const readBoxes = (data: Buffer): Box[] => {
  const boxes: Box[] = [];
  let start = 0;
  while (start < data.length) {
    let headerSize = 8;
    let size = data.readUInt32BE(start);
    if (size === 1) {
      // The real size follows in 64 bits.
      headerSize = 16;
      size = Number(data.readBigUInt64BE(start + 8));
    }
    else if (size === 0) {
      // The last box, which goes on to the end.
      size = data.length - start;
    }
    if (size < headerSize || start + size > data.length) {
      throw new Error(`The box at byte ${start} has no valid size.`);
    }
    boxes.push({
      type: data.toString('latin1', start + 4, start + 8),
      content: data.subarray(start + headerSize, start + size),
    });
    start += size;
  }
  return boxes;
};

/** The one box at a path of box types, such as `mdia`, `minf`. */
const getBox = (data: Buffer, ...[type, ...inner]: string[]): Buffer => {
  const box = readBoxes(data).find(candidate => candidate.type === type);
  if (!box) {
    throw new Error(`The file has no "${type}" box.`);
  }
  return inner.length > 0 ? getBox(box.content, ...inner) : box.content;
};

/** What kind of track it is, such as `vide` or `soun`. */
const getTrackKind = (track: Buffer): string => getBox(track, 'mdia', 'hdlr').toString('latin1', 8, 12);

/** A video track's size in pixels, how many frames it has, and every frame rate in it. */
export type Mp4Video = {
  readonly width: number;
  readonly height: number;
  readonly frames: number;
  readonly frameRates: readonly number[];
};

const readVideoTrack = (track: Buffer): Mp4Video => {
  const header = getBox(track, 'tkhd');
  const mediaHeader = getBox(track, 'mdia', 'mdhd');
  const samples = getBox(track, 'mdia', 'minf', 'stbl');
  const durations = getBox(samples, 'stts');
  // In version 1 of the media header, the two dates before the time scale have 64 bits each.
  const timescale = mediaHeader.readUInt32BE(mediaHeader[0] === 1 ? 20 : 12);
  return {
    // The size is the last thing in the track's header, in units of 1/65536 pixel.
    width: header.readUInt32BE(header.length - 8) / 65536,
    height: header.readUInt32BE(header.length - 4) / 65536,
    frames: getBox(samples, 'stsz').readUInt32BE(8),
    // Each run of equally long frames has 8 bytes: how many frames, and how long each is.
    frameRates: Array.from(
      { length: durations.readUInt32BE(4) },
      (_, index) => timescale / durations.readUInt32BE(12 + index * 8),
    ),
  };
};

export type Mp4Track = {
  /** What kind of track it is, such as `vide` or `soun`. */
  readonly kind: string;
  /** Only for a `vide` track. */
  readonly readVideo: () => Mp4Video;
};

/** Every track of an MP4 file. */
export const readMp4Tracks = (file: Buffer): Mp4Track[] => readBoxes(getBox(file, 'moov'))
  .filter(({ type }) => type === 'trak')
  .map(({ content }) => ({ kind: getTrackKind(content), readVideo: () => readVideoTrack(content) }));
