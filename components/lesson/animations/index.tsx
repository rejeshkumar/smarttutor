import type { ComponentType } from "react";
import type { AnimationKey } from "@/lib/lesson/visual";
import { Distillation } from "./Distillation";
import { PaperChromatography } from "./PaperChromatography";

/** Every built-in animation, by the key stored on a lesson page (see ANIMATIONS in lib/lesson/visual.ts). */
export const ANIMATION_COMPONENTS: Record<AnimationKey, ComponentType> = {
  distillation: Distillation,
  "paper-chromatography": PaperChromatography,
};
