import type { PageCollectionItemBase, DataCollectionItemBase } from '@nuxt/content'

declare module '@nuxt/content' {
   interface ContentCollectionItem extends PageCollectionItemBase {
    title: string
    description?: string
    category?: string
    series?: string
    seriesOrder?: number
    tags?: string[]
    date?: string
    sourceRepo?: string
    demoLink?: string
  }
  

  interface PageCollections {
    content: ContentCollectionItem
  }

  interface Collections {
    content: ContentCollectionItem
  }
}
