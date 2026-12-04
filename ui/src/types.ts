export interface FieldModel {
  name: string
  type: string
  required: boolean
  nullable: boolean
  readOnly: boolean
  format: string | null
  enum: (string | number)[] | null
}
export interface Theme {
  name?: string
  accent?: string
  logo?: string
  icon?: string
}
export interface Pagination {
  style: "offset" | "page"
  sizeParam: string
  cursorParam: string
  base: number
  defaultSize: number | null
  maxSize: number | null
}
export interface ResourceModel {
  name: string
  /** Set for a resource nested under another one: /parent/{param}/name */
  parent: { name: string; param: string } | null
  /** Server-side pagination detected from the list operation (query parameters). */
  pagination: Pagination | null
  /** Free-text search done by the API (query parameter), when it declares one. */
  search: { param: string } | null
  collectionPath: string
  itemPath: string | null
  idParam: string | null
  operations: Record<string, { method: string; path: string }>
  fields: FieldModel[]
  formFields: FieldModel[]
}
export interface AppModel {
  theme?: Theme | null
  /** External login hand-off, when the app was mounted with `auth`. */
  auth?: { loginUrl: string } | null
  title: string
  resources: ResourceModel[]
  unsupported: string[]
}
