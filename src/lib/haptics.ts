export type HapticIntent = "selection" | "confirmation" | "success" | "warning"

const preferenceKey = "portfolio:haptics"

// The Vibration API only accepts durations. These short patterns distinguish
// interaction meaning without claiming control over motor strength or texture.
const patterns: Record<HapticIntent, number | number[]> = {
  selection: 8,
  confirmation: 16,
  success: [10, 28, 14],
  warning: [8, 24, 8],
}

let preferenceOverride: boolean | undefined
const handledActivations = new WeakSet<Event>()

export interface HapticEnvironment {
  browser: string
  platform: string
  userAgent: string
  vibrationApiAvailable: boolean
  secureContext: boolean
  maxTouchPoints: number
  coarsePointer: boolean
  noHover: boolean
  preferenceEnabled: boolean
  documentVisible: boolean
  eligible: boolean
  reason: string
}

export interface HapticTrace {
  time: string
  intent: HapticIntent | "diagnostic-test"
  eventTrusted: boolean | null
  pointerDetail: number | null
  environment: HapticEnvironment
  eligibilityPassed: boolean
  reason: string
  vibrateInvoked: boolean
  vibrateReturnValue: boolean | null
  exception: string | null
}

type HapticDiagnosticUpdate = {
  environment: HapticEnvironment
  trace?: HapticTrace
}

const diagnosticListeners = new Set<(update: HapticDiagnosticUpdate) => void>()

function mediaMatches(query: string) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false
  try {
    return window.matchMedia(query).matches
  } catch {
    return false
  }
}

function browserName(userAgent: string) {
  const edge = userAgent.match(/Edg(?:A|iOS)?\/(\d+)/)
  if (edge) return `Edge ${edge[1]}`
  const samsung = userAgent.match(/SamsungBrowser\/(\d+)/)
  if (samsung) return `Samsung Internet ${samsung[1]}`
  const chrome = userAgent.match(/(?:Chrome|CriOS)\/(\d+)/)
  if (chrome) return `Chrome ${chrome[1]}`
  if (/Firefox\//.test(userAgent)) return "Firefox"
  if (/Edg\//.test(userAgent)) return "Edge"
  if (/Safari\//.test(userAgent)) return "Safari"
  return "Unknown browser"
}

export function getHapticEnvironment(): HapticEnvironment {
  const hasWindow = typeof window !== "undefined"
  const hasNavigator = typeof navigator !== "undefined"
  const userAgent = hasNavigator ? navigator.userAgent : ""
  const isAndroid = /Android/i.test(userAgent)
  const vibrationApiAvailable = hasNavigator && typeof navigator.vibrate === "function"
  const secureContext = hasWindow && window.isSecureContext
  const maxTouchPoints = hasNavigator ? navigator.maxTouchPoints : 0
  const coarsePointer = mediaMatches("(pointer: coarse)")
  const noHover = mediaMatches("(hover: none)")
  const preferenceEnabled = hasWindow ? getHapticsEnabled() : false
  const documentVisible = typeof document !== "undefined" && document.visibilityState === "visible"

  const reasons: string[] = []
  if (!vibrationApiAvailable) reasons.push("navigator.vibrate() is unavailable")
  if (!isAndroid) reasons.push("the current platform is not Android")
  if (maxTouchPoints <= 0) reasons.push("the browser reports no touch points")
  if (!coarsePointer) reasons.push("the primary pointer is not coarse")
  if (!preferenceEnabled) reasons.push("the haptic preference is off")

  return {
    browser: browserName(userAgent),
    platform: hasNavigator ? navigator.platform || (isAndroid ? "Android" : "Unknown platform") : "Unknown platform",
    userAgent,
    vibrationApiAvailable,
    secureContext,
    maxTouchPoints,
    coarsePointer,
    noHover,
    preferenceEnabled,
    documentVisible,
    eligible: reasons.length === 0,
    reason: reasons.length ? reasons.join("; ") : "all application eligibility checks passed",
  }
}

function publish(update: HapticDiagnosticUpdate) {
  if (diagnosticListeners.size === 0) return
  for (const listener of diagnosticListeners) listener(update)
}

export function publishHapticTrace(trace: HapticTrace) {
  if (diagnosticListeners.size === 0) return
  publish({ environment: trace.environment, trace })
}

export function subscribeHapticDiagnostics(listener: (update: HapticDiagnosticUpdate) => void) {
  diagnosticListeners.add(listener)
  return () => diagnosticListeners.delete(listener)
}

export function supportsHaptics() {
  return getHapticEnvironment().eligible
}

export function getHapticsEnabled() {
  if (preferenceOverride !== undefined) return preferenceOverride

  try {
    return window.localStorage.getItem(preferenceKey) !== "false"
  } catch {
    return true
  }
}

export function setHapticsEnabled(enabled: boolean) {
  preferenceOverride = enabled
  try {
    window.localStorage.setItem(preferenceKey, String(enabled))
  } catch {
    // Keep the in-memory choice for this page when storage is unavailable.
  }
  if (diagnosticListeners.size > 0) publish({ environment: getHapticEnvironment() })
}

function traceRequest(
  intent: HapticIntent,
  event: Event | undefined,
  pointerDetail: number | null,
) {
  const environment = getHapticEnvironment()
  let vibrateInvoked = false
  let vibrateReturnValue: boolean | null = null
  let exception: string | null = null
  if (environment.eligible) {
    const result = invokeHapticVibration(patterns[intent])
    vibrateInvoked = result.invoked
    vibrateReturnValue = result.returnValue
    exception = result.exception
  }
  if (diagnosticListeners.size > 0) {
    publishHapticTrace({
      time: new Date().toLocaleTimeString(), intent,
      eventTrusted: event?.isTrusted ?? null, pointerDetail,
      environment, eligibilityPassed: environment.eligible, reason: environment.reason,
      vibrateInvoked, vibrateReturnValue, exception,
    })
  }

  return vibrateReturnValue === true
}

export function invokeHapticVibration(pattern: number | number[]) {
  try {
    return { invoked: true, returnValue: navigator.vibrate(pattern), exception: null }
  } catch (error) {
    return {
      invoked: true,
      returnValue: null,
      exception: error instanceof Error ? `${error.name}: ${error.message}` : String(error),
    }
  }
}

/** Pointer-only feedback. A shared native event can produce at most one pulse. */
export function hapticForPointer(
  event: { detail: number; nativeEvent?: Event },
  intent: HapticIntent,
) {
  const activation = event.nativeEvent
  if (event.detail <= 0) {
    if (diagnosticListeners.size > 0) {
      const environment = getHapticEnvironment()
      publishHapticTrace({
        time: new Date().toLocaleTimeString(), intent,
        eventTrusted: activation?.isTrusted ?? null, pointerDetail: event.detail,
        environment, eligibilityPassed: false,
        reason: "pointer detail is zero; keyboard activation remains silent",
        vibrateInvoked: false, vibrateReturnValue: null, exception: null,
      })
    }
    return false
  }
  if (activation && handledActivations.has(activation)) {
    if (diagnosticListeners.size > 0) {
      const environment = getHapticEnvironment()
      publishHapticTrace({
        time: new Date().toLocaleTimeString(), intent,
        eventTrusted: activation.isTrusted, pointerDetail: event.detail,
        environment, eligibilityPassed: false,
        reason: "the same native activation was already handled",
        vibrateInvoked: false, vibrateReturnValue: null, exception: null,
      })
    }
    return false
  }
  if (activation) handledActivations.add(activation)

  return traceRequest(intent, activation, event.detail)
}
