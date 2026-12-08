// Read the actual R3F WebGL context, not a separate probe browser.
export type RendererInfo = {
  version: string | null;
  maskedVendor: string | null;
  maskedRenderer: string | null;
  vendor: string | null;
  renderer: string | null;
  reason: string | null;
};
export const rendererMarker = 'PES_WEBGL_CONTEXT_V1:';

export function readRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext): RendererInfo {
  const result: RendererInfo = {version: null, maskedVendor: null, maskedRenderer: null,
    vendor: null, renderer: null, reason: null};
  const get = (key: number) => {
    const value: unknown = gl.getParameter(key);
    return typeof value === 'string' && value.length ? value : null;
  };
  try {
    result.version = get(gl.VERSION);
    result.maskedVendor = get(gl.VENDOR);
    result.maskedRenderer = get(gl.RENDERER);
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    if (debug) {
      result.vendor = get(debug.UNMASKED_VENDOR_WEBGL);
      result.renderer = get(debug.UNMASKED_RENDERER_WEBGL);
    }
    if (!result.vendor || !result.renderer) result.reason = 'unmasked renderer unavailable';
  } catch {
    result.reason = 'WebGL context query failed';
  }
  return result;
}
