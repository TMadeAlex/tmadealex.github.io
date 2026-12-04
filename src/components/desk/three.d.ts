/*
 * The `three` package ships without its own types, and its types package is not
 * installed: the site adds one package for the desk, not two. The few parts the
 * desk uses (DeskGL.ts) are typed loosely here, so the build's type check passes.
 */
declare module "three";
declare module "three/addons/environments/RoomEnvironment.js";
declare module "three/addons/geometries/RoundedBoxGeometry.js";
declare module "three/addons/lights/RectAreaLightUniformsLib.js";
