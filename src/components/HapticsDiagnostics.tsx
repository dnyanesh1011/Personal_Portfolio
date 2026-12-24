"use client"

import { useEffect, useState } from "react"
import {
  getHapticEnvironment,
  invokeHapticVibration,
  publishHapticTrace,
  subscribeHapticDiagnostics,
  type HapticEnvironment,
  type HapticTrace,
} from "@/lib/haptics"

function Value({ label, children }: { label: string; children: React.ReactNode }) {
  return <div style={{ display: "grid", gridTemplateColumns: "112px minmax(0, 1fr)", gap: 8, padding: "2px 0" }}>
    <dt style={{ color: "#a6a6a6" }}>{label}</dt>
    <dd style={{ margin: 0, overflowWrap: "anywhere" }}>{children}</dd>
  </div>
}

export function HapticsDiagnostics() {
  const [visible, setVisible] = useState(false)
  const [environment, setEnvironment] = useState<HapticEnvironment | null>(null)
  const [trace, setTrace] = useState<HapticTrace | null>(null)

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("hapticsDebug") !== "1") return
    setVisible(true)
    const refresh = () => setEnvironment(getHapticEnvironment())
    refresh()
    const unsubscribe = subscribeHapticDiagnostics(update => {
      setEnvironment(update.environment)
      if (update.trace) setTrace(update.trace)
    })
    document.addEventListener("visibilitychange", refresh)
    return () => {
      unsubscribe()
      document.removeEventListener("visibilitychange", refresh)
    }
  }, [])

  function testVibration(event: React.MouseEvent<HTMLButtonElement>) {
    const environment = getHapticEnvironment()
    const trace: HapticTrace = {
      time: new Date().toLocaleTimeString(),
      intent: "diagnostic-test",
      eventTrusted: event.nativeEvent.isTrusted,
      pointerDetail: event.detail,
      environment,
      eligibilityPassed: environment.eligible,
      reason: environment.reason,
      vibrateInvoked: false,
      vibrateReturnValue: null,
      exception: null,
    }
    if (environment.eligible) {
      const result = invokeHapticVibration(80)
      trace.vibrateInvoked = result.invoked
      trace.vibrateReturnValue = result.returnValue
      trace.exception = result.exception
    }
    publishHapticTrace(trace)
  }

  if (process.env.NODE_ENV !== "development" || !visible) return null

  return <details data-testid="haptics-diagnostics" data-last-intent={trace?.intent ?? ""}
    data-eligibility-passed={trace ? String(trace.eligibilityPassed) : ""}
    data-vibrate-invoked={trace ? String(trace.vibrateInvoked) : ""}
    data-vibrate-return={trace?.vibrateReturnValue === null || !trace ? "not-called" : String(trace.vibrateReturnValue)}
    data-event-trusted={trace?.eventTrusted === null || !trace ? "not-available" : String(trace.eventTrusted)}
    data-pointer-detail={trace?.pointerDetail ?? "not-available"}
    data-last-reason={trace?.reason ?? ""}
    data-exception={trace?.exception ?? "none"}
    style={{
    position: "fixed", zIndex: 9999, left: 10, bottom: 10, width: "fit-content", maxWidth: "calc(100vw - 20px)",
    color: "#f6f6f6", background: "#171717", border: "1px solid #777", borderRadius: 8,
    boxShadow: "0 8px 28px #0008", font: "12px/1.4 system-ui, sans-serif",
  }}>
    <summary style={{ cursor: "pointer", padding: "8px 10px", fontWeight: 650 }}>
      Haptics diagnostics · development only
    </summary>
    <div style={{ width: "min(370px, calc(100vw - 20px))", maxHeight: "min(68vh, 560px)", overflow: "auto", padding: "0 10px 10px" }}>
      {environment ? <>
        <dl style={{ margin: "4px 0 10px" }}>
          <Value label="Browser / platform">{environment.browser} / {environment.platform}</Value>
          <Value label="Vibration API">{String(environment.vibrationApiAvailable)}</Value>
          <Value label="Secure context">{String(environment.secureContext)}</Value>
          <Value label="Touch points">{environment.maxTouchPoints}</Value>
          <Value label="Coarse pointer">{String(environment.coarsePointer)}</Value>
          <Value label="Hover none">{String(environment.noHover)}</Value>
          <Value label="Preference">{environment.preferenceEnabled ? "on" : "off"}</Value>
          <Value label="Document visible">{String(environment.documentVisible)}</Value>
          <Value label="Eligibility">{environment.eligible ? "eligible" : "blocked"}</Value>
          <Value label="Reason">{environment.reason}</Value>
        </dl>
        <details style={{ marginBottom: 8 }}>
          <summary style={{ cursor: "pointer" }}>User agent</summary>
          <code style={{ display: "block", paddingTop: 4, overflowWrap: "anywhere" }}>{environment.userAgent || "unavailable"}</code>
        </details>
      </> : <p>Reading browser capabilities…</p>}

      <div style={{ borderTop: "1px solid #444", paddingTop: 8 }}>
        <strong>Last semantic request</strong>
        {trace ? <dl style={{ margin: "4px 0 8px" }}>
          <Value label="Time">{trace.time}</Value>
          <Value label="Intent">{trace.intent}</Value>
          <Value label="Event trusted">{trace.eventTrusted === null ? "not available" : String(trace.eventTrusted)}</Value>
          <Value label="Pointer detail">{trace.pointerDetail === null ? "not available" : trace.pointerDetail}</Value>
          <Value label="Eligibility">{trace.eligibilityPassed ? "passed" : "blocked"}</Value>
          <Value label="Reason">{trace.reason}</Value>
          <Value label="vibrate() called">{String(trace.vibrateInvoked)}</Value>
          <Value label="Return value">{trace.vibrateReturnValue === null ? "not called" : String(trace.vibrateReturnValue)}</Value>
          <Value label="Exception">{trace.exception ?? "none"}</Value>
        </dl> : <p style={{ margin: "4px 0 8px", color: "#bdbdbd" }}>No haptic request received yet.</p>}
        <button type="button" onClick={testVibration} style={{
          border: "1px solid #999", borderRadius: 5, padding: "6px 9px", color: "#fff", background: "#303030", cursor: "pointer",
        }} data-testid="haptics-diagnostic-test">Test vibration (80 ms)</button>
        <p style={{ margin: "6px 0 0", color: "#bdbdbd" }}>
          The probe uses the same preference, Android/touch eligibility, and synchronous browser call as semantic interactions. Secure-context status is shown for comparison but does not block vibration.
        </p>
      </div>
    </div>
  </details>
}
