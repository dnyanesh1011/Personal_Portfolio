import Image from "next/image"
import { ArrowUpRight, Github, MousePointer2, PenTool, Send, Sparkles, Terminal } from "lucide-react"
import { work } from "@/data/work"
import { HapticLink } from "./HapticLink"

type Project = typeof work[number]

function Artwork({ item }: { item: Project }) {
  return <div className={"shot " + item.id}>
    <div className="screen">
      {item.image ? <Image src={item.image} alt={item.alt} fill sizes="(max-width: 767px) 90vw, 360px" /> :
        item.id === "canvasflow" ? <div><PenTool aria-hidden="true"/> CanvasFlow</div> : <div><Terminal aria-hidden="true"/> Blitz AI</div>}
    </div>
    <div aria-hidden="true" className="overlay">
      {item.id === "finote" && <div className="ribbon"><i/>317 Phase 2 tests</div>}
      {item.id === "tdrive" && <div className="stickers"><Send/><Sparkles/></div>}
      {item.id === "deployx" && <div className="selection"><b>DeployX</b><i/><i/><i/><i/></div>}
      {(item.id === "canvasflow" || item.id === "blitz-ai") &&
        <div className="pointer-art"><MousePointer2 size={14}/><b>{item.title}</b></div>}
      {item.id === "typescrape" && <div className="viewfinder"><span>REC</span><span>ISO 400</span></div>}
    </div>
  </div>
}

export function WorkCard({ item, expanded = false, headingLevel = "h3", showNotes = expanded }: { item: Project, expanded?: boolean, headingLevel?: "h2" | "h3", showNotes?: boolean }) {
  const url = "/projects/" + item.id
  const Title = headingLevel
  return <article className="project">
    {expanded ? <Artwork item={item}/> : <HapticLink className="project-link" href={url}>
      <Artwork item={item}/>
      <div className="project-title">
        <Title>{item.title}</Title>
        {item.status && <small>Private</small>}
        {item.upstream && <small>Public fork</small>}
      </div>
      <small>{item.category}</small>
    </HapticLink>}
    <p>{item.summary}</p>
    <div className="card-actions">
      <ul className="tags">{item.stack.split(" · ").slice(0, expanded ? undefined : 3).map(tag => <li key={tag}>{tag}</li>)}</ul>
      {!expanded && <HapticLink aria-label={item.title + " case study"} href={url}><ArrowUpRight size={18}/></HapticLink>}
      {item.link && <HapticLink aria-label={item.label} title={item.label} href={item.link} target="_blank" rel="noopener noreferrer"><Github size={18}/></HapticLink>}
    </div>
    {showNotes && <details open={expanded}>
        <summary>Engineering notes<span className="sr-only"> for {item.title}</span></summary>
        <p>{item.detail}</p>
        {!expanded && <p>{item.stack}</p>}
        {item.link && <HapticLink href={item.link}>{item.label} ↗</HapticLink>}
        {item.upstream && <HapticLink href={item.upstream}>Original TDrive by jeetrex17 ↗</HapticLink>}
      </details>}
  </article>
}
