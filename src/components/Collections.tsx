"use client"

import Image from "next/image"
import { useRef, useState } from "react"
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion"
import { ChevronDown, X } from "lucide-react"

type Cover = { title: string, image: string }
type Post = Cover & { href: string, points: string[] }

export function Shelf({ books }: { books: Array<Cover & { author: string }> }) {
  return <div className="gallery">{books.map(book =>
    <a className="book" key={book.title} href={"https://www.google.com/search?q=" + encodeURIComponent(book.title + " " + book.author)} target="_blank" rel="noopener noreferrer">
      <div className="binding">
        <i/><i/><i/>
        <div className="cover"><Image fill sizes="192px" src={book.image} alt={book.title}/></div>
      </div>
      <span>{book.author}</span>
    </a>)}</div>
}

function ArtworkTile({ art, poster }: { art: Cover, poster: boolean }) {
  const [loaded, setLoaded] = useState(false)
  return <>
    <Image src={art.image} width={384} height={576} className={loaded ? "loaded" : ""} onLoad={() => setLoaded(true)} alt={art.title}/>
    {poster && <span>{art.title}</span>}
  </>
}

export function Gallery({ items, sketches = false }: { items: Cover[], sketches?: boolean }) {
  const [selected, select] = useState<Cover | null>(null)
  const [zoom, setZoom] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const reduce = useReducedMotion()
  return <>
    <div className={sketches ? "sketches" : "gallery"}>{items.map(art => sketches ?
      <button key={art.title} onClick={() => { select(art); setZoom(false); dialog.current?.showModal() }}>
        <ArtworkTile art={art} poster={false}/>
      </button> :
      <div className="poster" key={art.title}><ArtworkTile art={art} poster/></div>
    )}</div>
    <dialog ref={dialog} aria-label={selected?.title} onCancel={e => { e.preventDefault(); select(null) }} onClick={e => {
      if (e.target === dialog.current) select(null)
    }}>
      <AnimatePresence onExitComplete={() => dialog.current?.close()}>
        {selected && <motion.div className="viewer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : .2, ease: "easeInOut" }}>
          <motion.div initial={{ opacity: 0, scale: .94, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: .94, y: 12 }} transition={reduce ? { duration: 0 } : { type: "spring", damping: 24, stiffness: 320 }}>
            <button aria-label="Close" onClick={() => select(null)}><X/></button>
            <h3>{selected.title}</h3>
            <button className="zoom" aria-pressed={zoom} aria-label="Zoom image" onClick={() => setZoom(!zoom)}>
              <Image width={720} height={720} src={selected.image} alt={selected.title}/>
            </button>
            <p>Click image to zoom {zoom ? "out" : "in"}</p>
          </motion.div>
        </motion.div>}
      </AnimatePresence>
    </dialog>
  </>
}

export function ArticlePreview({ article }: { article: Post }) {
  const [open, setOpen] = useState(false)
  const [hover, show] = useState(false)
  const reduce = useReducedMotion()
  const x = useMotionValue(0), y = useMotionValue(0), angle = useMotionValue(0)
  const position = { stiffness: 300, damping: 30, mass: .35 }
  const followX = useSpring(x, position), followY = useSpring(y, position)
  const rotate = useSpring(angle, { stiffness: 200, damping: 20, mass: .3 })
  return <article className="story" onPointerLeave={() => show(false)} onPointerMove={e => {
    if (e.pointerType !== "mouse" || reduce) return
    const box = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty("--x", e.clientX - box.left + "px")
    e.currentTarget.style.setProperty("--y", e.clientY - box.top + "px")
    x.set(e.clientX + 16)
    y.set(e.clientY - 80)
    angle.set(Math.min(10, Math.max(-10, e.movementX)))
    show(true)
  }}>
    <button aria-label={open ? "Hide details" : "Show details"} aria-expanded={open} onClick={() => setOpen(!open)}>
      <motion.span animate={{ rotate: open ? 180 : 0 }} whileTap={reduce ? undefined : { scale: .85 }}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 24 }}><ChevronDown/></motion.span>
    </button>
    <h3>{article.title}</h3>
    <AnimatePresence>
      {open && <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
        exit={{ height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : .35 }}>
        {article.points.map((item,i) => <motion.li key={item} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ duration: reduce ? 0 : .35, delay: reduce ? 0 : .08 + .06*i }}>{item}</motion.li>)}
      </motion.ul>}
    </AnimatePresence>
    <a href={article.href} target="_blank" rel="noopener noreferrer">Read ↗</a>
    <motion.div className="preview" aria-hidden="true" style={{ x: followX, y: followY, rotate }}
      animate={{ opacity: hover ? 1 : 0, scale: hover ? 1 : .9, filter: hover ? "blur(0px)" : "blur(4px)" }}
      transition={reduce ? { duration: 0 } : { opacity: { duration: .15, ease: "easeOut" }, scale: { type: "spring", stiffness: 380, damping: 26 }, filter: { duration: .2 } }}>
      <Image width={240} height={150} alt="" src={article.image}/>
    </motion.div>
  </article>
}
