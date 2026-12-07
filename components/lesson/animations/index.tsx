import type { ComponentType } from "react";
import type { AnimationKey } from "@/lib/lesson/visual";
import { Osmosis } from "./Osmosis";
import { Mitosis } from "./Mitosis";
import { Budding } from "./Budding";
import { Pollination } from "./Pollination";
import { Displacement } from "./Displacement";
import { Acceleration } from "./Acceleration";
import { CircularMotion } from "./CircularMotion";
import { BalancedForces } from "./BalancedForces";
import { Friction } from "./Friction";
import { ActionReaction } from "./ActionReaction";
import { Inertia } from "./Inertia";
import { PendulumEnergy } from "./PendulumEnergy";
import { Lever } from "./Lever";
import { Pulley } from "./Pulley";
import { GoldFoil } from "./GoldFoil";
import { BohrModel } from "./BohrModel";
import { IonicBond } from "./IonicBond";
import { CovalentBond } from "./CovalentBond";
import { ConservationOfMass } from "./ConservationOfMass";
import { SoundWave } from "./SoundWave";
import { Echo } from "./Echo";
import { WaterCycle } from "./WaterCycle";
import { SeaBreeze } from "./SeaBreeze";
import { CarbonCycle } from "./CarbonCycle";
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
  osmosis: Osmosis,
  mitosis: Mitosis,
  budding: Budding,
  pollination: Pollination,
  displacement: Displacement,
  acceleration: Acceleration,
  "circular-motion": CircularMotion,
  "balanced-forces": BalancedForces,
  friction: Friction,
  "action-reaction": ActionReaction,
  inertia: Inertia,
  "pendulum-energy": PendulumEnergy,
  lever: Lever,
  pulley: Pulley,
  "gold-foil": GoldFoil,
  "bohr-model": BohrModel,
  "ionic-bond": IonicBond,
  "covalent-bond": CovalentBond,
  "conservation-of-mass": ConservationOfMass,
  "sound-wave": SoundWave,
  echo: Echo,
  "water-cycle": WaterCycle,
  "sea-breeze": SeaBreeze,
  "carbon-cycle": CarbonCycle,
};
