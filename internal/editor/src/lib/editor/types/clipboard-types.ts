import { SerializedSchema } from '@draw-editor/store'
import { TLAsset, TLBinding, TLShape, TLShapeId, TLUser } from '@draw-editor/tlschema'

/** @public */
export interface TLContent {
	shapes: TLShape[]
	bindings: TLBinding[] | undefined
	rootShapeIds: TLShapeId[]
	assets: TLAsset[]
	schema: SerializedSchema
	users?: TLUser[]
}
