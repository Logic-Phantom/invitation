"""MP4 faststart: move the 'moov' box in front of 'mdat' so browsers can start
playing before the whole file has downloaded. Lossless (no re-encoding).

usage: python scripts/faststart.py input.mp4 output.mp4
"""
import struct
import sys

CONTAINERS = {b"moov", b"trak", b"mdia", b"minf", b"stbl", b"edts", b"dinf", b"udta", b"mvex"}


def top_level_boxes(f, size):
    pos = 0
    while pos < size:
        f.seek(pos)
        hdr = f.read(16)
        box_size, box_type = struct.unpack(">I4s", hdr[:8])
        if box_size == 1:
            box_size = struct.unpack(">Q", hdr[8:16])[0]
        elif box_size == 0:
            box_size = size - pos
        yield box_type, pos, box_size
        pos += box_size


def patch_offsets(buf, start, end, delta):
    pos = start
    while pos < end:
        box_size, box_type = struct.unpack(">I4s", buf[pos:pos + 8])
        header = 8
        if box_size == 1:
            box_size = struct.unpack(">Q", buf[pos + 8:pos + 16])[0]
            header = 16
        if box_size < header:
            raise ValueError("corrupt box")
        if box_type in CONTAINERS:
            patch_offsets(buf, pos + header, pos + box_size, delta)
        elif box_type == b"stco":
            count = struct.unpack(">I", buf[pos + 12:pos + 16])[0]
            for i in range(count):
                o = pos + 16 + i * 4
                value = struct.unpack(">I", buf[o:o + 4])[0] + delta
                if value > 0xFFFFFFFF:
                    raise ValueError("stco overflow; file too large for 32-bit offsets")
                struct.pack_into(">I", buf, o, value)
        elif box_type == b"co64":
            count = struct.unpack(">I", buf[pos + 12:pos + 16])[0]
            for i in range(count):
                o = pos + 16 + i * 8
                struct.pack_into(">Q", buf, o, struct.unpack(">Q", buf[o:o + 8])[0] + delta)
        pos += box_size


def main(src, dst):
    import os

    size = os.path.getsize(src)
    with open(src, "rb") as f:
        boxes = list(top_level_boxes(f, size))
        names = [b[0] for b in boxes]
        if b"moov" not in names or b"mdat" not in names:
            sys.exit("not a plain mp4 (no moov/mdat)")
        if names.index(b"moov") < names.index(b"mdat"):
            print("already faststart; copying as-is")
        moov = next(b for b in boxes if b[0] == b"moov")
        f.seek(moov[1])
        moov_buf = bytearray(f.read(moov[2]))
        if names.index(b"moov") > names.index(b"mdat"):
            patch_offsets(moov_buf, 8, len(moov_buf), len(moov_buf))
        with open(dst, "wb") as out:
            for box_type, pos, box_size in boxes:
                if box_type == b"moov":
                    continue
                if box_type == b"ftyp":
                    f.seek(pos)
                    out.write(f.read(box_size))
                    out.write(moov_buf)
                    continue
                f.seek(pos)
                remaining = box_size
                while remaining:
                    chunk = f.read(min(remaining, 1 << 22))
                    out.write(chunk)
                    remaining -= len(chunk)
    print("ok:", dst)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
