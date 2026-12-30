import { resumeBlocks } from '../mocks/resume'
import type { ResumeBlock } from '../types/resume'

export async function getResumeBlocks(): Promise<ResumeBlock[]> {
  return structuredClone(resumeBlocks)
}
