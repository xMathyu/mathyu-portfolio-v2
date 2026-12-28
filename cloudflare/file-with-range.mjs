/**
 * Serves a static file honoring `Range`. Workers static assets answer a range request with the
 * whole file (200), and Safari on iPhone doesn't play a video without a 206.
 * https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/#range-requests
 *
 * @param {Request} request
 * @param {{ fetch: typeof fetch }} assets
 */
export async function fileWithRange(request, assets) {
  // The conditional headers stay, so an unchanged file still answers 304.
  const plain = new Headers(request.headers);
  plain.delete("Range");
  const open = () => assets.fetch(new Request(request.url, { method: request.method, headers: plain }));

  const file = await open();
  const headers = new Headers(file.headers);
  headers.set("Accept-Ranges", "bytes");
  const whole = () => new Response(file.body, { status: file.status, headers });

  const wanted = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") ?? "");
  // Several ranges, or a stale `If-Range`, get the whole file.
  const ifRange = request.headers.get("If-Range");
  if (request.method !== "GET" || file.status !== 200 || !wanted || (!wanted[1] && !wanted[2])) return whole();
  if (ifRange && ifRange !== file.headers.get("ETag")) return whole();

  const size = await sizeOf(file, open);
  const start = wanted[1] ? Number(wanted[1]) : Math.max(0, size - Number(wanted[2]));
  const end = wanted[1] && wanted[2] ? Math.min(Number(wanted[2]), size - 1) : size - 1;
  if (start > end) {
    await file.body?.cancel();
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }

  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  const body = file.body.pipeThrough(slice(start, end)).pipeThrough(new FixedLengthStream(end - start + 1));
  return new Response(body, { status: 206, headers });
}

const sizes = new Map();

/** The assets binding gives no Content-Length: the file is counted once per ETag and instance. */
async function sizeOf(file, open) {
  const declared = Number(file.headers.get("Content-Length"));
  if (declared > 0) return declared;
  const etag = file.headers.get("ETag");
  if (etag && sizes.has(etag)) return sizes.get(etag);
  let size = 0;
  for await (const chunk of (await open()).body) size += chunk.byteLength;
  if (etag) sizes.set(etag, size);
  return size;
}

/** Lets bytes `start` to `end` of a stream through, both included, without holding the file. */
function slice(start, end) {
  let at = 0;
  return new TransformStream({
    transform(chunk, controller) {
      const from = Math.max(start - at, 0);
      const to = Math.min(end + 1 - at, chunk.byteLength);
      at += chunk.byteLength;
      if (from < to) controller.enqueue(chunk.subarray(from, to));
      if (at > end) controller.terminate();
    },
  });
}
