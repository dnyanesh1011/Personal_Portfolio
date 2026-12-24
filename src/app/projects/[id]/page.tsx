import Link from "next/link"
import { notFound } from "next/navigation"
import { work } from "@/data/work"
import { WorkCard } from "@/components/Work"
import { createPageMetadata } from "@/lib/page-metadata"
import type { Metadata } from "next"

type Props = { params: Promise<{ id: string }> }
export const generateStaticParams = () => work.map(({ id }) => ({ id }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const item = work.find(entry => entry.id === id)
  return item ? createPageMetadata({
    title: item.title + " | Dnyaneshwar Fulsundar",
    description: item.summary,
    path: "/projects/" + item.id,
  }) : {}
}

export default async function Project({ params }: Props) {
  const { id } = await params
  const item = work.find(entry => entry.id === id)
  if (!item) notFound()
  return <main id="main" className="frame single sequence">
    <Link href="/projects">← All projects</Link>
    <h1>{item.title}</h1>
    <WorkCard item={item} expanded/>
  </main>
}
