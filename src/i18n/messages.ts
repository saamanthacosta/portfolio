import type en from './en.json'

type LocaleSchema = typeof en

type LeafMessageKey<T> = T extends string
  ? never
  : T extends readonly unknown[]
    ? never
    : T extends object
      ? {
          [K in keyof T & string]: T[K] extends string
            ? K
            : LeafMessageKey<T[K]> extends never
              ? never
              : `${K}.${LeafMessageKey<T[K]>}`
        }[keyof T & string]
      : never

export type MessageKey = LeafMessageKey<LocaleSchema>

declare module 'vue-i18n' {
  export interface DefineLocaleMessage extends LocaleSchema {}
}
