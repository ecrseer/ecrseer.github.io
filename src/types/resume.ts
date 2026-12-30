export interface ResumeEntry {
  title?: string
  meta?: string
  description?: string
  bullets?: string[]
}

export interface ResumeBlock {
  id: string
  category: string
  title: string
  summary: string
  entries?: ResumeEntry[]
  technologies?: string[]
  links?: { label: string; url: string }[]
}
