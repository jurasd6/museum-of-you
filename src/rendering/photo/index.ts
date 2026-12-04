export {
  PHOTO_SHOTS,
  PHOTO_SHOT_IDS,
  getPhotoShot,
  aspectRatio,
  capturePixelSize,
  type CaptureAspect,
  type ShotAspect,
  type PhotoShot,
  type PhotoShotId,
  type Vec3,
} from './photo-shots'
export {
  captureFrame,
  applyWorldPose,
  snapshotCamera,
  restoreCamera,
  type CaptureOptions,
  type CaptureResult,
  type CaptureMime,
  type CameraSnapshot,
} from './capture'
export {
  shotAnchors,
  worldPoseForShot,
  localToWorld,
  scaleHeroAnchor,
  type ShotAnchors,
  type WorldCameraPose,
} from './shot-world'
