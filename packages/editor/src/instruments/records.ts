import {
  createCustomRecordId,
  T,
  type BaseRecord,
  type CustomRecordInfo,
  type JsonObject,
  type RecordId,
} from "@draw-editor/core";

export const INSTRUMENT_RECORD_TYPE = "canvas-slides-instrument" as const;

export type InstrumentType = "ruler" | "protractor" | "set-square" | "compass";

export type RulerState = {
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
};

export type ProtractorState = {
  cx: number;
  cy: number;
  r: number;
  rotation: number;
  armAngle: number;
};

export type SetSquareState = {
  x: number;
  y: number;
  w: number;
  rotation: number;
  variant: "45-45-90" | "30-60-90";
};

export type CompassState = {
  cx: number;
  cy: number;
  radius: number;
  armAngle: number;
};

export type InstrumentState =
  | RulerState
  | ProtractorState
  | SetSquareState
  | CompassState;

interface InstrumentRecordBase<
  Kind extends InstrumentType,
  Props extends InstrumentState,
> extends BaseRecord<typeof INSTRUMENT_RECORD_TYPE, TLInstrumentRecordId> {
  kind: Kind;
  props: Props;
  meta: JsonObject;
}

export type RulerInstrumentRecord = InstrumentRecordBase<
  "ruler",
  RulerState
>;
export type ProtractorInstrumentRecord = InstrumentRecordBase<
  "protractor",
  ProtractorState
>;
export type SetSquareInstrumentRecord = InstrumentRecordBase<
  "set-square",
  SetSquareState
>;
export type CompassInstrumentRecord = InstrumentRecordBase<
  "compass",
  CompassState
>;

export type TLInstrumentRecord =
  | RulerInstrumentRecord
  | ProtractorInstrumentRecord
  | SetSquareInstrumentRecord
  | CompassInstrumentRecord;

export type TLInstrumentRecordId = RecordId<TLInstrumentRecord>;

export const instrumentRecordIds: Record<InstrumentType, TLInstrumentRecordId> = {
  ruler: createCustomRecordId(
    INSTRUMENT_RECORD_TYPE,
    "ruler",
  ) as TLInstrumentRecordId,
  protractor: createCustomRecordId(
    INSTRUMENT_RECORD_TYPE,
    "protractor",
  ) as TLInstrumentRecordId,
  "set-square": createCustomRecordId(
    INSTRUMENT_RECORD_TYPE,
    "set-square",
  ) as TLInstrumentRecordId,
  compass: createCustomRecordId(
    INSTRUMENT_RECORD_TYPE,
    "compass",
  ) as TLInstrumentRecordId,
};

const baseFields = {
  id: T.string,
  typeName: T.literal(INSTRUMENT_RECORD_TYPE),
  meta: T.jsonValue,
};

const instrumentRecordValidator = T.union("kind", {
  ruler: T.object({
    ...baseFields,
    kind: T.literal("ruler"),
    props: T.object({
      x: T.number,
      y: T.number,
      w: T.number,
      h: T.number,
      rotation: T.number,
    }),
  }),
  protractor: T.object({
    ...baseFields,
    kind: T.literal("protractor"),
    props: T.object({
      cx: T.number,
      cy: T.number,
      r: T.number,
      rotation: T.number,
      armAngle: T.number,
    }),
  }),
  "set-square": T.object({
    ...baseFields,
    kind: T.literal("set-square"),
    props: T.object({
      x: T.number,
      y: T.number,
      w: T.number,
      rotation: T.number,
      variant: T.literalEnum("45-45-90", "30-60-90"),
    }),
  }),
  compass: T.object({
    ...baseFields,
    kind: T.literal("compass"),
    props: T.object({
      cx: T.number,
      cy: T.number,
      radius: T.number,
      armAngle: T.number,
    }),
  }),
});

export const instrumentSchemaRecords: Record<string, CustomRecordInfo> = {
  [INSTRUMENT_RECORD_TYPE]: {
    scope: "document",
    validator: instrumentRecordValidator,
  },
};

export function isInstrumentRecord(record: unknown): record is TLInstrumentRecord {
  return (
    typeof record === "object" &&
    record !== null &&
    "typeName" in record &&
    (record as { typeName?: unknown }).typeName === INSTRUMENT_RECORD_TYPE
  );
}

export function createInstrumentRecord(
  kind: "ruler",
  props: RulerState,
): RulerInstrumentRecord;
export function createInstrumentRecord(
  kind: "protractor",
  props: ProtractorState,
): ProtractorInstrumentRecord;
export function createInstrumentRecord(
  kind: "set-square",
  props: SetSquareState,
): SetSquareInstrumentRecord;
export function createInstrumentRecord(
  kind: "compass",
  props: CompassState,
): CompassInstrumentRecord;
export function createInstrumentRecord(
  kind: InstrumentType,
  props: InstrumentState,
): TLInstrumentRecord;
export function createInstrumentRecord(
  kind: InstrumentType,
  props: InstrumentState,
): TLInstrumentRecord {
  return {
    id: instrumentRecordIds[kind],
    typeName: INSTRUMENT_RECORD_TYPE,
    kind,
    props,
    meta: {},
  } as TLInstrumentRecord;
}
