import type { ChapterId } from '../data/portfolio'
import { agentTrace } from './AgentTrace'
import { bench } from './Bench'
import { islCall } from './IslCall'
import { ragChat } from './RagChat'
import { sentinel } from './Sentinel'
import type { Demo } from './types'

export const DEMOS: Record<ChapterId, Demo> = { scrag: ragChat, rag: bench, isl: islCall, agent: agentTrace, sentinel }
