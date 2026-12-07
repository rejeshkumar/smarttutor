import type { ComponentType } from "react";
import type { AnimationKey } from "@/lib/lesson/visual";
import { Centrifugation } from "./Centrifugation";
import { Crystallization } from "./Crystallization";
import { Dissolving } from "./Dissolving";
import { Distillation } from "./Distillation";
import { Evaporation } from "./Evaporation";
import { Filtration } from "./Filtration";
import { MagneticSeparation } from "./MagneticSeparation";
import { PaperChromatography } from "./PaperChromatography";
import { SeparatingFunnel } from "./SeparatingFunnel";
import { Sublimation } from "./Sublimation";
import { TyndallEffect } from "./TyndallEffect";

/** Every built-in animation, by the key stored on a lesson page (see ANIMATIONS in lib/lesson/visual.ts). */
export const ANIMATION_COMPONENTS: Record<AnimationKey, ComponentType> = {
  distillation: Distillation,
  "paper-chromatography": PaperChromatography,
  filtration: Filtration,
  evaporation: Evaporation,
  crystallization: Crystallization,
  "tyndall-effect": TyndallEffect,
  dissolving: Dissolving,
  centrifugation: Centrifugation,
  sublimation: Sublimation,
  "magnetic-separation": MagneticSeparation,
  "separating-funnel": SeparatingFunnel,
};
