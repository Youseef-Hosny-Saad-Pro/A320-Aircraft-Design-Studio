/**
 * A320-200 general-dimension reference set.
 *
 * Only values that could be read directly from the supplied aircraft
 * characteristics document are listed here. The document is an airport and
 * maintenance planning reference, not a type-design drawing set. Values in
 * this file are used to anchor the visible envelope and major feature stations;
 * they do not dimension the internal structural topology or make this a CAD
 * definition.
 */

export const AIRCRAFT_NOSE_Z = -18.8;

/** Aircraft-space Z for a station measured aft from the nose datum. */
export const stationZ = (metresFromNose: number) => AIRCRAFT_NOSE_Z + metresFromNose;

export interface ReferenceDimension {
  id: string;
  label: string;
  value: number;
  unit: "m";
  source: string;
  appliedTo: string;
}

export const A320_REFERENCE = {
  type: "A320-200",
  configuration: "Sharklet",
  document: "A320 Aircraft Characteristics — Airport and Maintenance Planning",
  revision: "May 01/23",
  scope:
    "General aircraft dimensions, door locations, cargo openings, cockpit visibility datum and landing-gear geometry only. No internal structural sizes, skin gauges or airfoil ordinates are taken from this source.",
  dimensions: [
    {
      id: "length",
      label: "Overall length",
      value: 37.57,
      unit: "m",
      source: "2-2-0 p.3",
      appliedTo: "Nose-to-tail envelope",
    },
    {
      id: "span-sharklet",
      label: "Wingspan · sharklet",
      value: 35.8,
      unit: "m",
      source: "2-2-0 p.4",
      appliedTo: "Wing, wingtip and winglet envelope",
    },
    {
      id: "span-tip-fence",
      label: "Wingspan · tip fence",
      value: 34.1,
      unit: "m",
      source: "2-2-0 p.2",
      appliedTo: "Reference only · not the modelled configuration",
    },
    {
      id: "fuselage-width",
      label: "Fuselage width",
      value: 3.95,
      unit: "m",
      source: "2-2-0 p.2",
      appliedTo: "Fuselage maximum width",
    },
    {
      id: "fuselage-height",
      label: "Fuselage height",
      value: 4.14,
      unit: "m",
      source: "2-2-0 p.2",
      appliedTo: "Fuselage cross-section height",
    },
    {
      id: "tail-span",
      label: "Horizontal-tail span",
      value: 12.45,
      unit: "m",
      source: "2-2-0 p.2",
      appliedTo: "Horizontal stabilizer and elevator envelope",
    },
    {
      id: "wheelbase",
      label: "Wheelbase",
      value: 12.64,
      unit: "m",
      source: "2-2-0 p.2",
      appliedTo: "Nose-to-main gear axle spacing",
    },
    {
      id: "main-track",
      label: "Main-gear track",
      value: 7.59,
      unit: "m",
      source: "2-2-0 p.2",
      appliedTo: "Main-gear pair centre spacing",
    },
    {
      id: "gear-width",
      label: "Overall gear width",
      value: 8.95,
      unit: "m",
      source: "2-2-0 p.2",
      appliedTo: "Reference envelope for the twin-wheel main gears",
    },
    {
      id: "engine-offset",
      label: "Engine centreline lateral offset · CFM56",
      value: 5.75,
      unit: "m",
      source: "2-2-0 p.3",
      appliedTo: "Nacelle, fan, core, exhaust and pylon lateral position",
    },
    {
      id: "nose-station",
      label: "Nose gear station from nose",
      value: 5.07,
      unit: "m",
      source: "2-2-0 p.2",
      appliedTo: "Nose gear and nose-wheel position",
    },
    {
      id: "pax-door-fwd",
      label: "Forward passenger door station (1L/1R)",
      value: 5.04,
      unit: "m",
      source: "2-7-0 p.3",
      appliedTo: "Forward passenger doors 1L and 1R",
    },
    {
      id: "pax-door-aft",
      label: "Aft passenger door station (4L/4R)",
      value: 29.64,
      unit: "m",
      source: "2-7-0 p.6",
      appliedTo: "Aft passenger doors 4L and 4R",
    },
    {
      id: "pax-door-width",
      label: "Passenger door width (1 & 4)",
      value: 0.81,
      unit: "m",
      source: "2-7-0 p.4, p.6",
      appliedTo: "Passenger doors 1L/1R and 4L/4R aperture width",
    },
    {
      id: "pax-door-height",
      label: "Passenger door height (1 & 4)",
      value: 1.85,
      unit: "m",
      source: "2-7-0 p.4, p.6",
      appliedTo: "Passenger doors 1L/1R and 4L/4R aperture height",
    },
    {
      id: "exit-fwd",
      label: "Forward overwing exit station (D2)",
      value: 14.43,
      unit: "m",
      source: "2-7-0 p.5",
      appliedTo: "Forward overwing exit pair",
    },
    {
      id: "exit-aft",
      label: "Aft overwing exit station (D3)",
      value: 15.28,
      unit: "m",
      source: "2-7-0 p.3, p.5",
      appliedTo: "Aft overwing exit pair",
    },
    {
      id: "exit-width",
      label: "Overwing exit width",
      value: 0.5,
      unit: "m",
      source: "2-7-0 p.5",
      appliedTo: "Overwing emergency exit aperture width",
    },
    {
      id: "exit-height",
      label: "Overwing exit height",
      value: 0.9,
      unit: "m",
      source: "2-7-0 p.5",
      appliedTo: "Overwing emergency exit aperture height",
    },
    {
      id: "cargo-door-fwd",
      label: "Forward cargo door station (C1)",
      value: 8.16,
      unit: "m",
      source: "2-7-0 p.7",
      appliedTo: "Forward lower-deck cargo door (RH)",
    },
    {
      id: "cargo-door-aft",
      label: "Aft cargo door station (C2)",
      value: 22.69,
      unit: "m",
      source: "2-7-0 p.9",
      appliedTo: "Aft lower-deck cargo door (RH)",
    },
    {
      id: "cargo-door-width",
      label: "Main cargo door width (C1 & C2)",
      value: 1.82,
      unit: "m",
      source: "2-7-0 p.7, p.9",
      appliedTo: "Forward and aft cargo door width",
    },
    {
      id: "cargo-door-bulk",
      label: "Bulk cargo door station (C3)",
      value: 26.29,
      unit: "m",
      source: "2-7-0 p.3, p.10",
      appliedTo: "Bulk cargo door (RH)",
    },
    {
      id: "cargo-door-bulk-width",
      label: "Bulk cargo door width (C3)",
      value: 0.95,
      unit: "m",
      source: "2-7-0 p.10",
      appliedTo: "Bulk cargo door width",
    },
    {
      id: "cockpit-eye-clearance",
      label: "Pilot eye clearance (CP1 · OEW)",
      value: 4.31,
      unit: "m",
      source: "2-3-0 p.3 / 4-4-0 p.2",
      appliedTo: "Flight deck window sill & sightline envelope",
    },
  ] satisfies ReferenceDimension[],
} as const;

export const REFERENCE_VALUE = Object.fromEntries(
  A320_REFERENCE.dimensions.map((dimension) => [dimension.id, dimension.value]),
) as Record<(typeof A320_REFERENCE.dimensions)[number]["id"], number>;

/** Visible envelope constants derived from the reference values above. */
export const A320_ENVELOPE = {
  noseZ: AIRCRAFT_NOSE_Z,
  tailTipZ: stationZ(REFERENCE_VALUE.length),
  fuselageMaxRadius: REFERENCE_VALUE["fuselage-width"] / 2,
  fuselageYScale: REFERENCE_VALUE["fuselage-height"] / REFERENCE_VALUE["fuselage-width"],
  wingHalfSpan: REFERENCE_VALUE["span-sharklet"] / 2,
  /**
   * Existing wing sections are lofted at a 17.3 m nominal tip station. Scaling
   * their output X keeps every wing-attached component in the same local
   * assembly while placing the main wingtip at 17.8 m. The winglet envelope
   * supplies the remaining 0.10 m of the 17.9 m half-span.
   */
  wingSpanScale: 17.8 / 17.3,
  horizontalTailHalfSpan: REFERENCE_VALUE["tail-span"] / 2,
  noseGearZ: stationZ(REFERENCE_VALUE["nose-station"]),
  mainGearZ: stationZ(REFERENCE_VALUE["nose-station"] + REFERENCE_VALUE.wheelbase),
  mainGearHalfTrack: REFERENCE_VALUE["main-track"] / 2,
  mainWheelPairOffset: 0.4635,
  engineLateralOffset: REFERENCE_VALUE["engine-offset"],
  paxDoorFwdZ: stationZ(REFERENCE_VALUE["pax-door-fwd"]),
  paxDoorAftZ: stationZ(REFERENCE_VALUE["pax-door-aft"]),
  paxDoorWidth: REFERENCE_VALUE["pax-door-width"],
  paxDoorHeight: REFERENCE_VALUE["pax-door-height"],
  cargoDoorFwdZ: stationZ(REFERENCE_VALUE["cargo-door-fwd"]),
  cargoDoorAftZ: stationZ(REFERENCE_VALUE["cargo-door-aft"]),
  cargoDoorWidth: REFERENCE_VALUE["cargo-door-width"],
  cargoDoorBulkZ: stationZ(REFERENCE_VALUE["cargo-door-bulk"]),
  cargoDoorBulkWidth: REFERENCE_VALUE["cargo-door-bulk-width"],
  overwingExitFwdZ: stationZ(REFERENCE_VALUE["exit-fwd"]),
  overwingExitAftZ: stationZ(REFERENCE_VALUE["exit-aft"]),
  overwingExitWidth: REFERENCE_VALUE["exit-width"],
  overwingExitHeight: REFERENCE_VALUE["exit-height"],
} as const;

export const REFERENCE_GEOMETRY_NOTE =
  "Envelope, door stations/apertures and cockpit window layout anchored to the supplied A320-200 general-dimension, door-location and cockpit-visibility figures (Rev May 01/23). Internal structure and airfoil definition remain conceptual and are not CAD-conformant.";
