export const contributions = [
  ["mpv", "Proposed separate bitmap overlay IDs for independent scripts.", "mpv-player/mpv/pull/18133"],
  ["Python Prompt Toolkit", "Submitted a fix for cancellation during SSH sessions.", "prompt-toolkit/python-prompt-toolkit/pull/2072"],
  ["Excalidraw", "Wrote a translation check for missing locale entries. See related issue.", "excalidraw/excalidraw/issues/11339"],
]

export const highlights = [
  ...contributions.map(([title, description, path]) => [title, description, "https://github.com/" + path]),
  ["Finote · testing", "Verified 317 automated tests and 58 physical acceptance cases in Phase 2.", "/projects/finote"],
  ["TDrive · Android", "Checked backup cancellation and recovery across four Android processes.", "/projects/tdrive"],
  ["CanvasFlow · collaboration", "Shared rooms synchronize shape edits and cursor positions through WebSockets.", "/projects/canvasflow"],
  ["DeployX · build logs", "Streamed output from asynchronous build workers to a React console.", "/projects/deployx"],
]
