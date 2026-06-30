import { GoogleGenerativeAI } from '@google/generative-ai'

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const GEMINI_MODEL = import.meta.env.VITE_GEMINI_MODEL || 'gemini-2.0-flash'
const genAI = GEMINI_API_KEY && GEMINI_API_KEY !== 'your_gemini_api_key_here'
  ? new GoogleGenerativeAI(GEMINI_API_KEY)
  : null

export function getGeminiConnectionStatus() {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
    return {
      connected: false,
      message: 'Add your Gemini API key to enable AI features.',
      model: GEMINI_MODEL,
    }
  }

  return {
    connected: Boolean(genAI),
    message: `Connected to ${GEMINI_MODEL}`,
    model: GEMINI_MODEL,
  }
}

function ensureGeminiKey() {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
    throw new Error('Please add your Gemini API key to the VITE_GEMINI_API_KEY environment variable.')
  }
}

function getModel() {
  if (!genAI) {
    ensureGeminiKey()
  }

  return genAI.getGenerativeModel({ model: GEMINI_MODEL })
}

function stripCodeFences(text) {
  if (!text) {
    return ''
  }

  return text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim()
}

function extractJsonObject(text) {
  if (!text) {
    return ''
  }

  const cleaned = stripCodeFences(text).trim()
  const start = cleaned.indexOf('{')
  if (start === -1) {
    return cleaned
  }

  let depth = 0
  let inString = false
  let escaped = false

  for (let index = start; index < cleaned.length; index += 1) {
    const char = cleaned[index]

    if (escaped) {
      escaped = false
      continue
    }

    if (char === '\\') {
      escaped = true
      continue
    }

    if (char === '"') {
      inString = !inString
      continue
    }

    if (inString) {
      continue
    }

    if (char === '{') {
      depth += 1
    } else if (char === '}') {
      depth -= 1
      if (depth === 0) {
        return cleaned.slice(start, index + 1)
      }
    }
  }

  return cleaned.slice(start)
}

function cleanGeminiResponse(text) {
  if (!text) {
    return ''
  }

  const withoutFences = stripCodeFences(text)
  return extractJsonObject(withoutFences)
}

function extractTextFromResponse(response) {
  if (!response) {
    return ''
  }

  if (typeof response.text === 'function') {
    try {
      const text = response.text()
      if (typeof text === 'string' && text.trim()) {
        return text
      }
    } catch {
      // Ignore unsupported response parsing fallbacks and use the fallback extraction path.
    }
  }

  const parts = response?.candidates?.flatMap((candidate) => candidate?.content?.parts || [])
    .map((part) => part?.text)
    .filter(Boolean)

  return parts.join('\n').trim()
}

function parseGeminiJson(rawText, label = 'Gemini') {
  const cleaned = cleanGeminiResponse(rawText)
  const extractedText = extractJsonObject(cleaned)

  if (!extractedText) {
    const error = new Error('Gemini returned an empty response.')
    throw error
  }

  let parsed
  try {
    parsed = JSON.parse(extractedText)
  } catch (error) {
    throw new Error(`Gemini returned invalid JSON: ${error.message}`)
  }

  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.prioritizedTasks)) {
    const error = new Error('Gemini response did not contain a valid prioritizedTasks array.')
    throw error
  }

  return { rawText, cleaned, extractedText, parsed }
}

function buildFallbackDailyPlan({ goals, deadlines, hours, priorities }) {
  const goalList = (goals || 'your main goals').split(/\n|,|;/).map((item) => item.trim()).filter(Boolean)
  const deadlineList = (deadlines || 'your current deadlines').split(/\n|,|;/).map((item) => item.trim()).filter(Boolean)
  const priorityList = (priorities || 'your top priorities').split(/\n|,|;/).map((item) => item.trim()).filter(Boolean)
  const hourText = hours || 'your available hours'

  const primaryGoal = goalList[0] || 'Complete your most important work'
  const primaryDeadline = deadlineList[0] || 'your next deadline'
  const firstPriority = priorityList[0] || 'your highest-priority task'

  return [
    `Start with ${primaryGoal}.`,
    `Review ${primaryDeadline} first and keep the day focused around ${firstPriority}.`,
    `Use ${hourText} to block time for deep work, admin tasks, and a short reset before the next priority.`,
    'Keep the plan simple: finish the highest-value task early, then move through the rest in order of urgency.',
  ].join(' ')
}

export async function generateDailyPlan({ goals, deadlines, hours, priorities }) {
  const fallbackPlan = buildFallbackDailyPlan({ goals, deadlines, hours, priorities })

  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
    return { text: fallbackPlan, fallback: true }
  }

  try {
    ensureGeminiKey()

    const prompt = `You are LifePilot AI, a premium productivity coach. Create a polished daily schedule for a user based on the following details. Return a concise but detailed plan with clear time blocks and realistic priorities.\n\nGoals: ${goals}\nDeadlines: ${deadlines}\nAvailable hours: ${hours}\nPriority tasks: ${priorities}`

    const model = getModel()
    const result = await model.generateContent(prompt)
    const responseText = extractTextFromResponse(result.response)

    return {
      text: responseText || fallbackPlan,
      fallback: !responseText,
    }
  } catch {
    return { text: fallbackPlan, fallback: true }
  }
}

export async function prioritizeTasksWithGemini(tasks) {
  ensureGeminiKey()

  const taskPayload = tasks.map((task) => ({
    title: task.title,
    category: task.category,
    priority: task.priority,
    deadline: task.deadline,
    completed: task.completed,
  }))

  const prompt = `You are LifePilot AI. Reorder the following tasks by urgency, deadlines, importance, and workload. You MUST respond with ONLY valid JSON. Do not include markdown, explanations, headings, code fences, or any extra text. Return this exact structure: {"prioritizedTasks":["Task 1","Task 2","Task 3"]}. Use the exact task titles from the input list. Preserve the original task titles and only reorder them.\n\nTasks: ${JSON.stringify(taskPayload)}`

  const strictPrompt = `You are a strict JSON-only task prioritizer. You MUST respond with ONLY valid JSON. Do not include markdown, explanations, headings, code fences, or any extra text. Return this exact structure: {"prioritizedTasks":["Task 1","Task 2","Task 3"]}. Use the exact task titles from the input list. Reorder by urgency, deadlines, importance, and workload.\n\nTasks: ${JSON.stringify(taskPayload)}`

  const model = getModel()

  const attemptPrompt = async (currentPrompt, label) => {
    const result = await model.generateContent(currentPrompt)
    const rawText = extractTextFromResponse(result.response)
    return parseGeminiJson(rawText, label)
  }

  try {
    const firstAttempt = await attemptPrompt(prompt, 'Initial prompt')
    const orderedTitles = firstAttempt.parsed.prioritizedTasks

    const taskMap = new Map(tasks.map((task) => [task.title, task]))
    const reorderedTasks = orderedTitles
      .map((title) => taskMap.get(title))
      .filter(Boolean)

    const missingTasks = tasks.filter((task) => !orderedTitles.includes(task.title))
    const finalTasks = [...reorderedTasks, ...missingTasks]

    return finalTasks.map((task, index) => ({
      ...task,
      priority: task.priority,
      reason: `Gemini reordered this task to position ${index + 1}.`,
    }))
  } catch (error) {
    try {
      const secondAttempt = await attemptPrompt(strictPrompt, 'Strict retry prompt')
      const orderedTitles = secondAttempt.parsed.prioritizedTasks

      const taskMap = new Map(tasks.map((task) => [task.title, task]))
      const reorderedTasks = orderedTitles
        .map((title) => taskMap.get(title))
        .filter(Boolean)

      const missingTasks = tasks.filter((task) => !orderedTitles.includes(task.title))
      const finalTasks = [...reorderedTasks, ...missingTasks]

      return finalTasks.map((task, index) => ({
        ...task,
        priority: task.priority,
        reason: `Gemini reordered this task to position ${index + 1}.`,
      }))
    } catch {
      throw new Error('Gemini could not return a valid task priority plan. Please try again.')
    }
  }
}
