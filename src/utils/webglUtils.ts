import * as THREE from 'three';

let cachedIsSoftwareGl: boolean | null = null;

/**
 * Probes WebGL renderer string at most once across the entire session so we do not
 * spawn throwaway WebGL contexts every time a 3D component mounts.
 */
export function isSoftwareWebGL(): boolean {
  if (cachedIsSoftwareGl !== null) return cachedIsSoftwareGl;
  if (typeof document === 'undefined') {
    cachedIsSoftwareGl = false;
    return false;
  }

  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) {
      cachedIsSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedIsSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedIsSoftwareGl;
  } catch {
    cachedIsSoftwareGl = true;
    return true;
  }
}

/**
 * Disposes geometry, materials, and textures attached to an Object3D subtree.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse(obj => {
    const renderable = obj as THREE.Mesh;
    if (renderable.geometry) {
      renderable.geometry.dispose();
    }
    const mat = renderable.material;
    if (Array.isArray(mat)) {
      mat.forEach(m => {
        const std = m as THREE.MeshStandardMaterial;
        std.map?.dispose();
        m.dispose();
      });
    } else if (mat) {
      const std = mat as THREE.MeshStandardMaterial;
      std.map?.dispose();
      mat.dispose();
    }
  });
}

/**
 * Blurs any focused non-text-input element (such as header/menu buttons) so
 * Spacebar or Enter game controls cannot accidentally re-trigger page navigation,
 * modals, or pause/reset buttons.
 */
export function blurActiveNonInputElement(): void {
  if (typeof document === 'undefined') return;
  const active = document.activeElement;
  if (
    active instanceof HTMLElement &&
    !(active instanceof HTMLInputElement) &&
    !(active instanceof HTMLTextAreaElement) &&
    !active.isContentEditable &&
    active !== document.body
  ) {
    active.blur();
  }
}
