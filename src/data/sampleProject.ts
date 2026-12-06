import { DEFAULT_CANVAS_BACKGROUND, EditorProject } from '../types/editor';

export function createInitialSampleProject(): EditorProject {
  return {
    aspectRatio: '9:16',
    canvasBackground: { ...DEFAULT_CANVAS_BACKGROUND },
    videoClips: [],
    pipClips: [],
    overlays: [],
    audioClips: [],
  };
}

