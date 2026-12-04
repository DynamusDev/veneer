export interface FieldModel {
  name: string
  type: string
  required: boolean
  nullable: boolean
  readOnly: boolean
  format: string | null
  enum: (string | number)[] | null
}
export interface ResourceModel {
  name: string
  collectionPath: string
  itemPath: string | null
  idParam: string | null
  operations: Record<string, { method: string; path: string }>
  fields: FieldModel[]
  formFields: FieldModel[]
}
export interface AppModel {
  title: string
  resources: ResourceModel[]
  unsupported: string[]
}
