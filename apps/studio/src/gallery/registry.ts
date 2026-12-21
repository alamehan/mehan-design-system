import {
  ChartNoAxesCombined,
  Headphones,
  House,
  PanelsTopLeft,
  PenTool,
  Plane,
  Puzzle,
  ShoppingBag,
  SquareCheck,
  SquareTerminal,
} from 'lucide-react';
import {GALLERY_CONCEPTS} from './concepts';
import {arrangeDemos} from './conceptRules';
import {ambientMixer} from './demos/ambientMixer';
import {shapeAnEasingCurve} from './demos/shapeAnEasingCurve';
import {testATypeface} from './demos/testATypeface';
import {mixAGradient} from './demos/mixAGradient';
import {programADrumLoop} from './demos/programADrumLoop';
import {setARoomTemperature} from './demos/setARoomTemperature';
import {balanceHomeEnergy} from './demos/balanceHomeEnergy';
import {planACarCharge} from './demos/planACarCharge';
import {adjustSmartBlinds} from './demos/adjustSmartBlinds';
import {logADailyHabit} from './demos/logADailyHabit';
import {voteInAPoll} from './demos/voteInAPoll';
import {playAMiniSynth} from './demos/playAMiniSynth';
import {scheduleAnAppointment} from './demos/scheduleAnAppointment';
import {shuffleAPalette} from './demos/shuffleAPalette';
import {weaveATilePattern} from './demos/weaveATilePattern';
import {assignMeetingActions} from './demos/assignMeetingActions';
import {checkAWallet} from './demos/checkAWallet';
import {completeAChecklist} from './demos/completeAChecklist';
import {inspectSpending} from './demos/inspectSpending';
import {setNotificationChannels} from './demos/setNotificationChannels';
import {trackWeeklyRuns} from './demos/trackWeeklyRuns';
import {bookACabin} from './demos/bookACabin';
import {changeABoardingSeat} from './demos/changeABoardingSeat';
import {chooseADelivery} from './demos/chooseADelivery';
import {inviteATeammate} from './demos/inviteATeammate';
import {pickAnAppAccent} from './demos/pickAnAppAccent';
import {positionACover} from './demos/positionACover';
import {reviewCloudStorage} from './demos/reviewCloudStorage';
import {runAFocusTimer} from './demos/runAFocusTimer';
import {starTrail} from './demos/starTrail';
import {leaveApprovals} from './demos/leaveApprovals';
import {orderACoffee} from './demos/orderACoffee';
import {pendantLight} from './demos/pendantLight';
import {projectSetup} from './demos/projectSetup';
import {salesAnalytics} from './demos/salesAnalytics';
import {wallpaperStudio} from './demos/wallpaperStudio';
import {waterAHouseplant} from './demos/waterAHouseplant';
import {pancakeRecipe} from './demos/pancakeRecipe';
import {sneakerDesigner} from './demos/sneakerDesigner';
import {bakeryRewards} from './demos/bakeryRewards';
import {carryOnPacker} from './demos/carryOnPacker';
import {sunsetViewpoints} from './demos/sunsetViewpoints';
import {checkAColorPair} from './demos/checkAColorPair';
import {readAnAnalogClock} from './demos/readAnAnalogClock';
import {buildTheSameFraction} from './demos/buildTheSameFraction';
import {splitABeamOfLight} from './demos/splitABeamOfLight';
import {seeATableJoin} from './demos/seeATableJoin';
import {inspectABuildWaterfall} from './demos/inspectABuildWaterfall';
import {followADesignToken} from './demos/followADesignToken';
import {weighARefill} from './demos/weighARefill';
import {splitADinnerBill} from './demos/splitADinnerBill';
import {applyAMarketOffer} from './demos/applyAMarketOffer';
import {inspectATrailProfile} from './demos/inspectATrailProfile';
import {pickAFerryCrossing} from './demos/pickAFerryCrossing';
import {chooseAMetroTransfer} from './demos/chooseAMetroTransfer';
import {exploreADataObject} from './demos/exploreADataObject';
import {lightTheBulb} from './demos/lightTheBulb';
import {orderALifeCycle} from './demos/orderALifeCycle';
import {resolveATextConflict} from './demos/resolveATextConflict';
import {revealAFossil} from './demos/revealAFossil';
import {stageARelease} from './demos/stageARelease';
import {buildASentence} from './demos/buildASentence';
import {buildAnIsometricRoom} from './demos/buildAnIsometricRoom';
import {completeAReflection} from './demos/completeAReflection';
import {foldAFieldGuide} from './demos/foldAFieldGuide';
import {makeAFestivalPass} from './demos/makeAFestivalPass';
import {readTheHarborWind} from './demos/readTheHarborWind';
import {reconcileTheShelf} from './demos/reconcileTheShelf';
import {separateTheInkLayers} from './demos/separateTheInkLayers';
import {tailorAJacket} from './demos/tailorAJacket';
import {whereReadersGo} from './demos/whereReadersGo';
import {bookABikeRepair} from './demos/bookABikeRepair';
import {collectCityMemories} from './demos/collectCityMemories';
import {compareOrbitalPeriods} from './demos/compareOrbitalPeriods';
import {exploreTheLunchRush} from './demos/exploreTheLunchRush';
import {findAStudioCompanion} from './demos/findAStudioCompanion';
import {rebuildASailboat} from './demos/rebuildASailboat';
import {setACleaningZone} from './demos/setACleaningZone';
import {shelterThePatio} from './demos/shelterThePatio';
import {trackAChartClimb} from './demos/trackAChartClimb';
import {unlockAProductionRun} from './demos/unlockAProductionRun';
import {alignATinyIcon} from './demos/alignATinyIcon';
import {animateAPaperBird} from './demos/animateAPaperBird';
import {chooseATrainCarriage} from './demos/chooseATrainCarriage';
import {countForeignChange} from './demos/countForeignChange';
import {cutShapesFromShapes} from './demos/cutShapesFromShapes';
import {exchangeASize} from './demos/exchangeASize';
import {fillALunchBox} from './demos/fillALunchBox';
import {findABikeReturnDock} from './demos/findABikeReturnDock';
import {findOverlapAcrossCities} from './demos/findOverlapAcrossCities';
import {findTheBlocker} from './demos/findTheBlocker';
import {makeAConnection} from './demos/makeAConnection';
import {organizeTheFridge} from './demos/organizeTheFridge';
import {planAClimbingSequence} from './demos/planAClimbingSequence';
import {prepareASafePreview} from './demos/prepareASafePreview';
import {rehearseAFailedSave} from './demos/rehearseAFailedSave';
import {sequenceAVinylSide} from './demos/sequenceAVinylSide';
import {setAGuestAccessWindow} from './demos/setAGuestAccessWindow';
import {testAResponsiveComponent} from './demos/testAResponsiveComponent';
import {tradeAShift} from './demos/tradeAShift';
import {nightScenery, pastelScenery} from './scenery';
import type {GalleryCollection, GalleryDemo, GalleryDemoDefinition} from './types';

export const GALLERY_COLLECTIONS: readonly GalleryCollection[] = [
  {id: 'forms', label: {id: 'Bentuk visual', en: 'Visual forms'}, icon: PanelsTopLeft},
  {id: 'work', label: {id: 'Produktivitas', en: 'Productivity'}, icon: SquareCheck},
  {id: 'insights', label: {id: 'Wawasan', en: 'Insights'}, icon: ChartNoAxesCombined},
  {id: 'lifestyle', label: {id: 'Gaya hidup', en: 'Lifestyle'}, icon: Headphones},
  {id: 'creative', label: {id: 'Alat kreatif', en: 'Creative tools'}, icon: PenTool},
  {id: 'home', label: {id: 'Rumah pintar', en: 'Smart home'}, icon: House},
  {id: 'commerce', label: {id: 'Belanja', en: 'Commerce'}, icon: ShoppingBag},
  {id: 'travel', label: {id: 'Perjalanan', en: 'Travel'}, icon: Plane},
  {id: 'play', label: {id: 'Main & belajar', en: 'Play & learn'}, icon: Puzzle},
  {id: 'dev', label: {id: 'Alat developer', en: 'Developer tools'}, icon: SquareTerminal},
];

/** How many demos one collection holds at most (supports expansion beyond the first 100 planned cards). */
export const COLLECTION_QUOTA = 30;

/** Every built demo module, in any order: the band arranges them. */
export const GALLERY_DEMO_MODULES: readonly GalleryDemoDefinition[] = [
  adjustSmartBlinds,
  alignATinyIcon,
  ambientMixer,
  animateAPaperBird,
  applyAMarketOffer,
  assignMeetingActions,
  bakeryRewards,
  balanceHomeEnergy,
  bookABikeRepair,
  bookACabin,
  buildASentence,
  buildAnIsometricRoom,
  buildTheSameFraction,
  carryOnPacker,
  changeABoardingSeat,
  checkAColorPair,
  checkAWallet,
  chooseADelivery,
  chooseAMetroTransfer,
  chooseATrainCarriage,
  collectCityMemories,
  compareOrbitalPeriods,
  completeAChecklist,
  completeAReflection,
  countForeignChange,
  cutShapesFromShapes,
  exchangeASize,
  exploreADataObject,
  exploreTheLunchRush,
  fillALunchBox,
  findABikeReturnDock,
  findAStudioCompanion,
  findOverlapAcrossCities,
  findTheBlocker,
  foldAFieldGuide,
  followADesignToken,
  inspectABuildWaterfall,
  inspectATrailProfile,
  inspectSpending,
  inviteATeammate,
  leaveApprovals,
  lightTheBulb,
  logADailyHabit,
  makeAConnection,
  makeAFestivalPass,
  mixAGradient,
  orderACoffee,
  orderALifeCycle,
  organizeTheFridge,
  pancakeRecipe,
  pendantLight,
  pickAFerryCrossing,
  pickAnAppAccent,
  planACarCharge,
  planAClimbingSequence,
  playAMiniSynth,
  positionACover,
  prepareASafePreview,
  programADrumLoop,
  projectSetup,
  readAnAnalogClock,
  readTheHarborWind,
  rebuildASailboat,
  reconcileTheShelf,
  rehearseAFailedSave,
  resolveATextConflict,
  revealAFossil,
  reviewCloudStorage,
  runAFocusTimer,
  salesAnalytics,
  scheduleAnAppointment,
  seeATableJoin,
  separateTheInkLayers,
  sequenceAVinylSide,
  setACleaningZone,
  setAGuestAccessWindow,
  setARoomTemperature,
  setNotificationChannels,
  shapeAnEasingCurve,
  shelterThePatio,
  shuffleAPalette,
  sneakerDesigner,
  splitABeamOfLight,
  splitADinnerBill,
  stageARelease,
  starTrail,
  sunsetViewpoints,
  tailorAJacket,
  testAResponsiveComponent,
  testATypeface,
  trackAChartClimb,
  trackWeeklyRuns,
  tradeAShift,
  unlockAProductionRun,
  voteInAPoll,
  wallpaperStudio,
  waterAHouseplant,
  weaveATilePattern,
  weighARefill,
  whereReadersGo,
];

/** Resolves a demo against its concept card (backdrop, tone, lead, hue, frame). */
function resolveDemo(definition: GalleryDemoDefinition): GalleryDemo {
  const concept = GALLERY_CONCEPTS.find(c => c.id === definition.id);
  if (!concept) throw new Error(`Showcase demo without a concept card: ${definition.id}`);
  if (!concept.frame) throw new Error(`Showcase demo without a frame: ${definition.id}`);
  return {
    ...definition,
    tone: concept.tone,
    lead: concept.lead,
    hue: concept.hue,
    frame: concept.frame,
    scenery: concept.tone === 'night' ? nightScenery(concept.hue) : pastelScenery(concept.hue),
  };
}

/**
 * Built demos in their opening order: rows alternate collections, keep night
 * scenes and full-tile screens apart, vary backdrops and alternate illustrated
 * with interface-led screens.
 */
export const GALLERY_DEMOS: readonly GalleryDemo[] = arrangeDemos(GALLERY_DEMO_MODULES.map(resolveDemo));

/** Display names for catalog specimens whose id is not the component name. */
const SPECIMEN_LABELS: Readonly<Record<string, string>> = {
  'choice-tiles': 'ChoiceTiles',
  'empty-scene': 'MehanEmptyState',
};

/** Component name shown on a demo's specimen token. */
export function specimenLabel(id: string): string {
  return (
    SPECIMEN_LABELS[id] ??
    id
      .split('-')
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join('')
  );
}
