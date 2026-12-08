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
import { XylemPhloem } from "./XylemPhloem";
import { NerveImpulse } from "./NerveImpulse";
import { MuscleContraction } from "./MuscleContraction";
import { MeristemGrowth } from "./MeristemGrowth";
import { FiveKingdoms } from "./FiveKingdoms";
import { ClassificationHierarchy } from "./ClassificationHierarchy";
import { BinomialName } from "./BinomialName";
import { FossilFormation } from "./FossilFormation";
import { Microscope } from "./Microscope";
import { Meiosis } from "./Meiosis";
import { ProteinFactory } from "./ProteinFactory";
import { ThomsonModel } from "./ThomsonModel";
import { CathodeRay } from "./CathodeRay";
import { Isotopes } from "./Isotopes";
import { WorkDone } from "./WorkDone";
import { InclinedPlane } from "./InclinedPlane";
import { Power } from "./Power";
import { EnergyTransformation } from "./EnergyTransformation";
import { MotionGraph } from "./MotionGraph";
import { VelocityTimeGraph } from "./VelocityTimeGraph";
import { StoppingDistance } from "./StoppingDistance";
import { SaturatedSolution } from "./SaturatedSolution";
import { NewtonsCradle } from "./NewtonsCradle";
import { SpringBalance } from "./SpringBalance";
import { SoundVacuum } from "./SoundVacuum";
import { WaveProperties } from "./WaveProperties";
import { VegetativePropagation } from "./VegetativePropagation";
import { SporeFormation } from "./SporeFormation";
import { PlantFertilisation } from "./PlantFertilisation";
import { Albedo } from "./Albedo";
import { NitrogenCycle } from "./NitrogenCycle";
import { SunAngle } from "./SunAngle";
import { Compass } from "./Compass";
import { MolecularMass } from "./MolecularMass";
import { ConstantProportions } from "./ConstantProportions";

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
  "xylem-phloem": XylemPhloem,
  "nerve-impulse": NerveImpulse,
  "muscle-contraction": MuscleContraction,
  "meristem-growth": MeristemGrowth,
  "five-kingdoms": FiveKingdoms,
  "classification-hierarchy": ClassificationHierarchy,
  "binomial-name": BinomialName,
  "fossil-formation": FossilFormation,
  microscope: Microscope,
  meiosis: Meiosis,
  "protein-factory": ProteinFactory,
  "thomson-model": ThomsonModel,
  "cathode-ray": CathodeRay,
  isotopes: Isotopes,
  "work-done": WorkDone,
  "inclined-plane": InclinedPlane,
  power: Power,
  "energy-transformation": EnergyTransformation,
  "motion-graph": MotionGraph,
  "velocity-time-graph": VelocityTimeGraph,
  "stopping-distance": StoppingDistance,
  "saturated-solution": SaturatedSolution,
  "newtons-cradle": NewtonsCradle,
  "spring-balance": SpringBalance,
  "sound-vacuum": SoundVacuum,
  "wave-properties": WaveProperties,
  "vegetative-propagation": VegetativePropagation,
  "spore-formation": SporeFormation,
  "plant-fertilisation": PlantFertilisation,
  albedo: Albedo,
  "nitrogen-cycle": NitrogenCycle,
  "sun-angle": SunAngle,
  compass: Compass,
  "molecular-mass": MolecularMass,
  "constant-proportions": ConstantProportions,
};
