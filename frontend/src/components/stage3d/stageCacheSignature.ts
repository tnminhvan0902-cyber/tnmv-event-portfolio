import * as THREE from 'three';

const materialValues = ['opacity','roughness','metalness','emissiveIntensity','envMapIntensity','clearcoat','clearcoatRoughness','sheen','sheenRoughness','anisotropy','transmission','thickness','ior','bumpScale','normalScale','side','shadowSide','transparent','depthWrite','color','emissive','sheenColor','specularColor','map','roughnessMap','bumpMap','normalMap','envMap'];
function valueKey(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value !== 'object') return String(value);
  if (value instanceof THREE.Texture) return value.uuid + ':' + value.version;
  if (value instanceof THREE.Color) return value.toArray().join('/');
  if ('toArray' in value && typeof value.toArray === 'function') return value.toArray().join('/');
  if (Array.isArray(value) || ArrayBuffer.isView(value)) return Array.from(value as ArrayLike<unknown>).map(valueKey).join('/');
  return '';
}

/** Uniform values and ordinary PBR setters do not increment material.version.
 * Track both explicitly; exclude the animated layer so its clock never causes
 * a static stage rebuild. No renderer-private APIs or React rerenders needed. */
export function stageCacheSignature(scene: THREE.Scene, camera: THREE.Camera, width: number, height: number, shadows: boolean, exposure: number) {
  camera.updateMatrixWorld();
  const parts: (string | number | boolean)[] = [width,height,scene.environment?.uuid ?? '',scene.environmentIntensity,shadows,exposure,valueKey(scene.background),...camera.matrixWorld.elements,...camera.projectionMatrix.elements];
  scene.traverse(object => {
    if (object.layers.mask === 2 || object.layers.mask === 4) return;
    parts.push(object.id,object.visible,object.castShadow,object.receiveShadow,...object.position.toArray(),...object.quaternion.toArray(),...object.scale.toArray());
    if (object instanceof THREE.Light) parts.push(object.intensity,object.color.getHex());
    if (object instanceof THREE.SpotLight) parts.push(object.angle,object.penumbra,object.distance,object.decay,...object.target.position.toArray(),object.shadow.bias,object.shadow.normalBias,object.shadow.radius,...object.shadow.mapSize.toArray());
    if (object instanceof THREE.PointLight) parts.push(object.distance,object.decay);
    if (object instanceof THREE.Mesh) {
      parts.push(object.geometry.uuid,object.geometry.attributes.position?.version ?? 0,object.geometry.attributes.normal?.version ?? 0,object.geometry.attributes.color?.version ?? 0);
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        parts.push(material.id,material.version);
        const values = material as unknown as Record<string, unknown>;
        for (const key of materialValues) parts.push(valueKey(values[key]));
        if (material instanceof THREE.ShaderMaterial) for (const uniform of Object.values(material.uniforms)) parts.push(valueKey(uniform.value));
      }
    }
  });
  return parts.join(',');
}
